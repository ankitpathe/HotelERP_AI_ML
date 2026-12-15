import express from 'express';
import { z } from 'zod';
import prisma from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { emitPropertyEvent } from '../services/socketService.js';
import { parseJson, toJson } from '../utils/json.js';

const router = express.Router();
router.use(requireAuth);

const inventoryItemSchema = z.object({
  sku: z.string().trim().min(1),
  name: z.string().trim().min(1),
  category: z.string().trim().optional().default('General'),
  department: z.string().trim().optional().default('Kitchen & F&B'),
  unit: z.string().trim().optional().default('kg'),
  currentStock: z.coerce.number().nonnegative().optional().default(0),
  reorderLevel: z.coerce.number().nonnegative().optional().default(5),
  costPerUnit: z.coerce.number().nonnegative().optional().default(0),
  location: z.string().trim().optional().default('Dry Pantry Shelf'),
  supplierName: z.string().trim().optional().default(''),
});

const movementSchema = z.object({
  inventoryItemId: z.string().trim().min(1),
  type: z.enum(['IN', 'OUT', 'WASTAGE', 'ADJUSTMENT']),
  qty: z.coerce.number().positive(),
  reason: z.string().trim().optional().default('Manual stock movement'),
});

const recipeSchema = z.object({
  dishName: z.string().trim().min(1),
  linkedMenuItemCode: z.string().trim().optional().default(''),
  category: z.string().trim().optional().default('Main Course'),
  isSubRecipe: z.boolean().optional().default(false),
  yieldQty: z.coerce.number().positive().optional().default(1),
  yieldUnit: z.string().trim().optional().default('Portion'),
  portionMultipliers: z.record(z.coerce.number().positive()).optional().default({ Half: 0.6, Full: 1, Standard: 1 }),
  ingredients: z.array(z.any()).optional().default([]),
  aliases: z.array(z.string()).optional().default([]),
  status: z.enum(['active', 'archived']).optional().default('active'),
  costPerPortion: z.coerce.number().nonnegative().optional().default(0),
});

const supplierSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().optional().default(''),
  email: z.string().trim().optional().default(''),
  gstin: z.string().trim().optional().default(''),
  taxType: z.string().trim().optional().default('Regular GST'),
  state: z.string().trim().optional().default('Madhya Pradesh'),
  address: z.string().trim().optional().default(''),
  department: z.string().trim().optional().default('Kitchen & F&B'),
  balanceDue: z.coerce.number().nonnegative().optional().default(0),
});

const purchaseSchema = z.object({
  supplierId: z.string().optional().nullable(),
  supplierName: z.string().trim().min(1),
  billNo: z.string().trim().optional().default(''),
  items: z
    .array(
      z.object({
        sku: z.string().optional(),
        name: z.string().trim().min(1),
        qty: z.coerce.number().positive(),
        unit: z.string().optional().default('kg'),
        rate: z.coerce.number().nonnegative().default(0),
      })
    )
    .min(1),
  taxAmount: z.coerce.number().nonnegative().optional().default(0),
  paidAmount: z.coerce.number().nonnegative().optional().default(0),
  status: z.enum(['Draft', 'Approved', 'Dispatched', 'Delivered', 'Returned']).optional().default('Approved'),
});

// Inventory Items
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const items = await prisma.inventoryItem.findMany({
      where: { propertyId: req.propertyId },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    res.json({ success: true, items });
  })
);

router.post(
  '/',
  validateBody(inventoryItemSchema),
  asyncHandler(async (req, res) => {
    const item = await prisma.inventoryItem.create({
      data: { propertyId: req.propertyId, ...req.validatedBody },
    });
    emitPropertyEvent(req.propertyId, 'inventory:updated', item);
    res.status(201).json({ success: true, item });
  })
);

router.patch(
  '/:id',
  validateBody(inventoryItemSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.inventoryItem.findFirst({
      where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { sku: req.params.id }] },
    });
    if (!existing) throw new AppError('Inventory item not found', 404);
    const updated = await prisma.inventoryItem.update({
      where: { id: existing.id },
      data: req.validatedBody,
    });
    emitPropertyEvent(req.propertyId, 'inventory:updated', updated);
    res.json({ success: true, item: updated });
  })
);

// Stock Movements & Wastage
router.get(
  '/movements',
  asyncHandler(async (req, res) => {
    const movements = await prisma.stockMovement.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    res.json({ success: true, items: movements });
  })
);

router.post(
  '/movements',
  validateBody(movementSchema),
  asyncHandler(async (req, res) => {
    const { inventoryItemId, type, qty, reason } = req.validatedBody;
    const result = await prisma.$transaction(async (tx) => {
      const inv = await tx.inventoryItem.findFirst({
        where: { propertyId: req.propertyId, OR: [{ id: inventoryItemId }, { sku: inventoryItemId }] },
      });
      if (!inv) throw new AppError('Inventory item not found', 404);

      const delta = type === 'IN' ? qty : -qty;
      const newStock = Math.max(0, Math.round((inv.currentStock + delta) * 1000) / 1000);

      const updatedInv = await tx.inventoryItem.update({
        where: { id: inv.id },
        data: { currentStock: newStock },
      });

      const movement = await tx.stockMovement.create({
        data: {
          propertyId: req.propertyId,
          inventoryItemId: inv.id,
          sku: inv.sku,
          itemName: inv.name,
          type,
          qty: delta,
          unit: inv.unit,
          previousStock: inv.currentStock,
          newStock,
          reason,
          performedBy: req.user.name,
        },
      });

      return { item: updatedInv, movement };
    });

    emitPropertyEvent(req.propertyId, 'inventory:updated', result.item);
    res.status(201).json({ success: true, ...result });
  })
);

// Recipes (BOM)
const serializeRecipe = (r) => ({
  ...r,
  portionMultipliers: parseJson(r.portionMultipliersJson, {}),
  ingredients: parseJson(r.ingredientsJson, []),
  aliases: parseJson(r.aliasesJson, []),
});

router.get(
  '/recipes',
  asyncHandler(async (req, res) => {
    const recipes = await prisma.recipe.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { dishName: 'asc' },
    });
    res.json({ success: true, items: recipes.map(serializeRecipe) });
  })
);

router.post(
  '/recipes',
  validateBody(recipeSchema),
  asyncHandler(async (req, res) => {
    const { portionMultipliers, ingredients, aliases, ...rest } = req.validatedBody;
    const recipe = await prisma.recipe.create({
      data: {
        propertyId: req.propertyId,
        ...rest,
        portionMultipliersJson: toJson(portionMultipliers, '{}'),
        ingredientsJson: toJson(ingredients, '[]'),
        aliasesJson: toJson(aliases, '[]'),
      },
    });
    res.status(201).json({ success: true, item: serializeRecipe(recipe) });
  })
);

router.patch(
  '/recipes/:id',
  validateBody(recipeSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.recipe.findFirst({ where: { id: req.params.id, propertyId: req.propertyId } });
    if (!existing) throw new AppError('Recipe not found', 404);
    const { portionMultipliers, ingredients, aliases, ...rest } = req.validatedBody;
    const updated = await prisma.recipe.update({
      where: { id: existing.id },
      data: {
        ...rest,
        ...(portionMultipliers ? { portionMultipliersJson: toJson(portionMultipliers, '{}') } : {}),
        ...(ingredients ? { ingredientsJson: toJson(ingredients, '[]') } : {}),
        ...(aliases ? { aliasesJson: toJson(aliases, '[]') } : {}),
      },
    });
    res.json({ success: true, item: serializeRecipe(updated) });
  })
);

// Suppliers & Purchase Orders
router.get(
  '/suppliers',
  asyncHandler(async (req, res) => {
    const suppliers = await prisma.supplier.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, items: suppliers });
  })
);

router.post(
  '/suppliers',
  validateBody(supplierSchema),
  asyncHandler(async (req, res) => {
    const supplier = await prisma.supplier.create({
      data: { propertyId: req.propertyId, ...req.validatedBody },
    });
    res.status(201).json({ success: true, item: supplier });
  })
);

router.get(
  '/purchases',
  asyncHandler(async (req, res) => {
    const orders = await prisma.purchaseOrder.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({
      success: true,
      items: orders.map((po) => ({ ...po, items: parseJson(po.itemsJson, []) })),
    });
  })
);

router.post(
  '/purchases',
  validateBody(purchaseSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const subtotal = data.items.reduce((s, it) => s + it.qty * it.rate, 0);
    const totalAmount = Math.round((subtotal + data.taxAmount) * 100) / 100;
    const poNumber = `PO-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const po = await prisma.$transaction(async (tx) => {
      const createdPo = await tx.purchaseOrder.create({
        data: {
          propertyId: req.propertyId,
          poNumber,
          supplierId: data.supplierId || null,
          supplierName: data.supplierName,
          billNo: data.billNo,
          itemsJson: toJson(data.items, '[]'),
          subtotal,
          taxAmount: data.taxAmount,
          totalAmount,
          paidAmount: data.paidAmount,
          status: data.status,
        },
      });

      if (data.status === 'Delivered') {
        for (const line of data.items) {
          const inv = await tx.inventoryItem.findFirst({
            where: {
              propertyId: req.propertyId,
              OR: [...(line.sku ? [{ sku: line.sku }] : []), { name: line.name }],
            },
          });
          if (inv) {
            const newStock = Math.round((inv.currentStock + line.qty) * 1000) / 1000;
            await tx.inventoryItem.update({
              where: { id: inv.id },
              data: { currentStock: newStock },
            });
            await tx.stockMovement.create({
              data: {
                propertyId: req.propertyId,
                inventoryItemId: inv.id,
                sku: inv.sku,
                itemName: inv.name,
                type: 'IN',
                qty: line.qty,
                unit: inv.unit,
                previousStock: inv.currentStock,
                newStock,
                referenceId: poNumber,
                reason: `Purchase Delivered (${data.supplierName})`,
                performedBy: req.user.name,
              },
            });
          }
        }
      }

      return createdPo;
    });

    res.status(201).json({ success: true, item: { ...po, items: parseJson(po.itemsJson, []) } });
  })
);

export default router;
