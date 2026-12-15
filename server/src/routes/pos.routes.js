import express from 'express';
import { z } from 'zod';
import prisma from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { postRoomChargeTx } from '../services/folioService.js';
import { emitPropertyEvent } from '../services/socketService.js';
import { parseJson, toJson } from '../utils/json.js';

const router = express.Router();
router.use(requireAuth);

const serializeOrder = (o) => ({
  ...o,
  items: parseJson(o.itemsJson, []),
});

const menuItemSchema = z.object({
  code: z.string().trim().min(1),
  name: z.string().trim().min(1),
  description: z.string().optional().default(''),
  category: z.string().trim().optional().default('Main Course'),
  isVeg: z.boolean().optional().default(true),
  hasPortions: z.boolean().optional().default(false),
  halfRate: z.coerce.number().nonnegative().optional().default(0),
  rate: z.coerce.number().nonnegative(),
  taxRate: z.coerce.number().nonnegative().optional().default(5),
  station: z.string().trim().optional().default('Main Hot Kitchen'),
  inStock: z.boolean().optional().default(true),
  recipeId: z.string().optional().nullable(),
});

const orderItemSchema = z.object({
  code: z.string().optional().default(''),
  name: z.string().trim().min(1),
  portion: z.string().optional().default('Standard'),
  qty: z.coerce.number().positive(),
  rate: z.coerce.number().nonnegative(),
  isVeg: z.boolean().optional().default(true),
  status: z.string().optional().default('Draft'),
  kotId: z.string().optional().nullable(),
  notes: z.string().optional().default(''),
});

const createOrderSchema = z.object({
  orderType: z.enum(['Dine-In', 'Takeaway', 'Room Delivery', 'Aggregator']).optional().default('Dine-In'),
  tableCode: z.string().trim().optional().nullable(),
  roomNumber: z.string().trim().optional().nullable(),
  guestName: z.string().trim().optional().default('Walk-in Guest'),
  guestPhone: z.string().trim().optional().default(''),
  steward: z.string().trim().optional(),
  items: z.array(orderItemSchema).min(1),
  discountAmount: z.coerce.number().nonnegative().optional().default(0),
  deliveryFee: z.coerce.number().nonnegative().optional().default(0),
  taxRate: z.coerce.number().nonnegative().optional().default(5),
  instructions: z.string().optional().default(''),
});

const settleOrderSchema = z.object({
  paymentMode: z.enum(['CASH', 'UPI', 'CARD', 'BANK', 'ROOM_FOLIO']).default('UPI'),
  roomNumber: z.string().trim().optional(),
  discountAmount: z.coerce.number().nonnegative().optional(),
  notes: z.string().optional().default(''),
});

function computeTotals(items, { taxRate = 5, discountAmount = 0, deliveryFee = 0 } = {}) {
  const subtotal = items.reduce((sum, it) => sum + (Number(it.rate) || 0) * (Number(it.qty) || 1), 0);
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxable * (taxRate / 100) * 100) / 100;
  const totalAmount = Math.round((taxable + taxAmount + deliveryFee) * 100) / 100;
  return { subtotal, taxAmount, totalAmount };
}

// Menu CRUD
router.get(
  '/menu',
  asyncHandler(async (req, res) => {
    const items = await prisma.menuItem.findMany({
      where: { propertyId: req.propertyId },
      orderBy: [{ category: 'asc' }, { code: 'asc' }],
    });
    res.json({ success: true, items });
  })
);

router.post(
  '/menu',
  validateBody(menuItemSchema),
  asyncHandler(async (req, res) => {
    const item = await prisma.menuItem.create({
      data: { propertyId: req.propertyId, ...req.validatedBody },
    });
    res.status(201).json({ success: true, item });
  })
);

router.patch(
  '/menu/:id',
  validateBody(menuItemSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.menuItem.findFirst({
      where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { code: req.params.id }] },
    });
    if (!existing) throw new AppError('Menu item not found', 404);
    const updated = await prisma.menuItem.update({
      where: { id: existing.id },
      data: req.validatedBody,
    });
    res.json({ success: true, item: updated });
  })
);

router.delete(
  '/menu/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.menuItem.findFirst({
      where: { propertyId: req.propertyId, id: req.params.id },
    });
    if (!existing) throw new AppError('Menu item not found', 404);
    await prisma.menuItem.delete({ where: { id: existing.id } });
    res.json({ success: true });
  })
);

// Tables
router.get(
  '/tables',
  asyncHandler(async (req, res) => {
    const tables = await prisma.posTable.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { tableCode: 'asc' },
    });
    res.json({ success: true, items: tables });
  })
);

router.patch(
  '/tables/:tableCode',
  validateBody(
    z.object({
      status: z.enum(['Vacant', 'Occupied', 'Billed']).optional(),
      activeOrderId: z.string().nullable().optional(),
      capacity: z.coerce.number().int().min(1).optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const existing = await prisma.posTable.findFirst({
      where: { propertyId: req.propertyId, tableCode: req.params.tableCode },
    });
    if (!existing) throw new AppError('POS table not found', 404);
    const updated = await prisma.posTable.update({
      where: { id: existing.id },
      data: req.validatedBody,
    });
    emitPropertyEvent(req.propertyId, 'pos:tables:updated', updated);
    res.json({ success: true, item: updated });
  })
);

// POS Orders
router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const { status, tableCode } = req.query;
    const orders = await prisma.posOrder.findMany({
      where: {
        propertyId: req.propertyId,
        ...(status ? { status: String(status) } : {}),
        ...(tableCode ? { tableCode: String(tableCode) } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, items: orders.map(serializeOrder) });
  })
);

router.post(
  '/orders',
  validateBody(createOrderSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const orderNo = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const { subtotal, taxAmount, totalAmount } = computeTotals(data.items, data);

    const created = await prisma.$transaction(async (tx) => {
      const order = await tx.posOrder.create({
        data: {
          propertyId: req.propertyId,
          orderNo,
          orderType: data.orderType,
          tableCode: data.tableCode || null,
          roomNumber: data.roomNumber || null,
          guestName: data.guestName,
          guestPhone: data.guestPhone,
          steward: data.steward || req.user.name,
          status: 'Open',
          subtotal,
          taxAmount,
          discountAmount: data.discountAmount,
          deliveryFee: data.deliveryFee,
          totalAmount,
          itemsJson: toJson(data.items, '[]'),
          instructions: data.instructions,
        },
      });

      if (data.tableCode) {
        await tx.posTable.updateMany({
          where: { propertyId: req.propertyId, tableCode: data.tableCode },
          data: { status: 'Occupied', activeOrderId: order.id },
        });
      }

      return order;
    });

    const out = serializeOrder(created);
    emitPropertyEvent(req.propertyId, 'pos:orders:updated', out);
    res.status(201).json({ success: true, item: out });
  })
);

router.patch(
  '/orders/:id',
  validateBody(createOrderSchema.partial().extend({ status: z.string().optional() })),
  asyncHandler(async (req, res) => {
    const existing = await prisma.posOrder.findFirst({
      where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { orderNo: req.params.id }] },
    });
    if (!existing) throw new AppError('POS order not found', 404);

    const items = req.validatedBody.items || parseJson(existing.itemsJson, []);
    const discountAmount = req.validatedBody.discountAmount ?? existing.discountAmount;
    const deliveryFee = req.validatedBody.deliveryFee ?? existing.deliveryFee;
    const { subtotal, taxAmount, totalAmount } = computeTotals(items, { discountAmount, deliveryFee });

    const { items: _items, taxRate: _tr, ...rest } = req.validatedBody;
    const updated = await prisma.posOrder.update({
      where: { id: existing.id },
      data: {
        ...rest,
        subtotal,
        taxAmount,
        discountAmount,
        deliveryFee,
        totalAmount,
        itemsJson: toJson(items, '[]'),
      },
    });

    const out = serializeOrder(updated);
    emitPropertyEvent(req.propertyId, 'pos:orders:updated', out);
    res.json({ success: true, item: out });
  })
);

router.post(
  '/orders/:id/settle',
  validateBody(settleOrderSchema),
  asyncHandler(async (req, res) => {
    const { paymentMode, roomNumber, discountAmount, notes } = req.validatedBody;

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.posOrder.findFirst({
        where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { orderNo: req.params.id }] },
      });
      if (!order) throw new AppError('POS order not found', 404);
      if (order.status === 'Settled') throw new AppError('Order is already settled', 409);

      const items = parseJson(order.itemsJson, []);
      const finalDiscount = discountAmount ?? order.discountAmount;
      const { subtotal, taxAmount, totalAmount } = computeTotals(items, {
        discountAmount: finalDiscount,
        deliveryFee: order.deliveryFee,
      });

      const updatedOrder = await tx.posOrder.update({
        where: { id: order.id },
        data: {
          status: 'Settled',
          paymentMode,
          discountAmount: finalDiscount,
          subtotal,
          taxAmount,
          totalAmount,
        },
      });

      if (order.tableCode) {
        await tx.posTable.updateMany({
          where: { propertyId: req.propertyId, tableCode: order.tableCode },
          data: { status: 'Vacant', activeOrderId: null },
        });
      }

      const invoiceNo = `INV-POS-${Date.now().toString().slice(-6)}`;
      const sourceLabel = order.tableCode
        ? `Restaurant Table ${order.tableCode}`
        : order.roomNumber || roomNumber
        ? `Room ${roomNumber || order.roomNumber}`
        : order.orderType;

      let folioCharge = null;
      if (paymentMode === 'ROOM_FOLIO') {
        const targetRoom = roomNumber || order.roomNumber;
        if (!targetRoom) throw new AppError('Room number is required when posting to room folio', 400);
        const posted = await postRoomChargeTx(tx, {
          propertyId: req.propertyId,
          roomNumber: targetRoom,
          dept: 'Restaurant (POS)',
          billNo: invoiceNo,
          description: `POS Order ${order.orderNo}`,
          amount: totalAmount,
          items,
          postedBy: req.user.name,
        });
        folioCharge = posted.charge;
      } else {
        await tx.cashTransaction.create({
          data: {
            propertyId: req.propertyId,
            receiptNo: `REC-${Date.now()}-${Math.floor(Math.random() * 900)}`,
            mode: paymentMode,
            type: 'IN',
            amount: totalAmount,
            guestName: order.guestName,
            roomOrTable: sourceLabel,
            source: `POS Settlement (${order.orderNo})`,
            referenceNote: notes,
            createdBy: req.user.name,
          },
        });
      }

      const invoice = await tx.salesInvoice.create({
        data: {
          propertyId: req.propertyId,
          invoiceNo,
          guestName: order.guestName,
          source: sourceLabel,
          sourceType: 'Restaurant POS',
          baseAmount: subtotal - finalDiscount,
          gst: taxAmount,
          totalAmount,
          paymentMode: paymentMode === 'ROOM_FOLIO' ? 'Room Folio' : paymentMode,
          status: paymentMode === 'ROOM_FOLIO' ? 'Posted to Room' : 'Paid',
          itemsJson: toJson(items, '[]'),
          notes,
        },
      });

      return { order: serializeOrder(updatedOrder), invoice, folioCharge };
    });

    emitPropertyEvent(req.propertyId, 'pos:orders:settled', result.order);
    res.json({ success: true, ...result });
  })
);

export default router;
