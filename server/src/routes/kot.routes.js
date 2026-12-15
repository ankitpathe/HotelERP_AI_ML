import express from 'express';
import { z } from 'zod';
import prisma from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { deductRecipeStockTx, reverseRecipeStockTx } from '../services/stockService.js';
import { emitPropertyEvent } from '../services/socketService.js';
import { parseJson, toJson } from '../utils/json.js';

const router = express.Router();
router.use(requireAuth);

const serializeKot = (k) => ({
  ...k,
  id: k.id,
  items: parseJson(k.itemsJson, []),
});

const fireKotSchema = z.object({
  kotNumber: z.string().trim().optional(),
  orderId: z.string().trim().optional().nullable(),
  orderNo: z.string().trim().optional().default(''),
  orderType: z.string().trim().optional().default('Dine-In'),
  destination: z.string().trim().min(1),
  tableCode: z.string().trim().optional().nullable(),
  roomNumber: z.string().trim().optional().nullable(),
  station: z.string().trim().optional().default('Main Hot Kitchen'),
  outlet: z.string().trim().optional().default('Main Kitchen'),
  steward: z.string().trim().optional(),
  guestName: z.string().trim().optional().default(''),
  instructions: z.string().optional().default(''),
  skipStockDeduction: z.boolean().optional().default(false),
  items: z
    .array(
      z.object({
        id: z.string().optional(),
        code: z.string().optional(),
        recipeId: z.string().optional(),
        name: z.string().trim().min(1),
        portion: z.string().optional().default('Standard'),
        qty: z.coerce.number().positive().default(1),
        isVeg: z.boolean().optional().default(true),
        note: z.string().optional().default(''),
        done: z.boolean().optional().default(false),
      })
    )
    .min(1),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, station } = req.query;
    const tickets = await prisma.kotTicket.findMany({
      where: {
        propertyId: req.propertyId,
        ...(status ? { status: String(status) } : {}),
        ...(station ? { station: String(station) } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, items: tickets.map(serializeKot) });
  })
);

router.post(
  '/',
  validateBody(fireKotSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const kotNumber = data.kotNumber || `KOT-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

    const result = await prisma.$transaction(async (tx) => {
      const normalizedItems = data.items.map((it, idx) => ({
        ...it,
        id: it.id || `${kotNumber}-item-${idx}`,
        status: 'New',
        done: Boolean(it.done),
      }));

      let deductedItems = [];
      let stockDeducted = false;
      if (!data.skipStockDeduction) {
        const deduction = await deductRecipeStockTx(tx, {
          propertyId: req.propertyId,
          orderItems: normalizedItems,
          referenceId: kotNumber,
          performedBy: data.steward || req.user.name,
        });
        deductedItems = deduction.deductedItems;
        stockDeducted = deductedItems.length > 0;
      }

      const ticket = await tx.kotTicket.create({
        data: {
          propertyId: req.propertyId,
          kotNumber,
          orderId: data.orderId || null,
          orderNo: data.orderNo,
          orderType: data.orderType,
          destination: data.destination,
          tableCode: data.tableCode || null,
          roomNumber: data.roomNumber || null,
          station: data.station,
          outlet: data.outlet,
          steward: data.steward || req.user.name,
          guestName: data.guestName,
          status: 'New',
          instructions: data.instructions,
          itemsJson: toJson(normalizedItems, '[]'),
          stockDeducted,
        },
      });

      if (data.orderId) {
        await tx.posOrder.updateMany({
          where: { id: data.orderId, propertyId: req.propertyId },
          data: { status: 'KOT Fired' },
        });
      }

      return { ticket: serializeKot(ticket), deductedItems };
    });

    emitPropertyEvent(req.propertyId, 'kot:created', result.ticket);
    if (result.deductedItems.length > 0) {
      emitPropertyEvent(req.propertyId, 'inventory:updated', { reason: 'KOT_DEDUCTION', kotNumber });
    }
    res.status(201).json({ success: true, item: result.ticket, deductedItems: result.deductedItems });
  })
);

router.patch(
  '/:id/status',
  validateBody(
    z.object({
      status: z.enum(['New', 'Preparing', 'Ready', 'Served', 'Cancelled']).optional(),
      onHold: z.boolean().optional(),
      itemIndex: z.coerce.number().int().nonnegative().optional(),
      itemDone: z.boolean().optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const existing = await prisma.kotTicket.findFirst({
      where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { kotNumber: req.params.id }] },
    });
    if (!existing) throw new AppError('KOT ticket not found', 404);

    const { status, onHold, itemIndex, itemDone } = req.validatedBody;
    const items = parseJson(existing.itemsJson, []);

    if (itemIndex !== undefined && items[itemIndex]) {
      items[itemIndex] = {
        ...items[itemIndex],
        done: itemDone ?? !items[itemIndex].done,
        status: (itemDone ?? !items[itemIndex].done) ? 'Ready' : 'Preparing',
      };
    }

    const updateData = {
      itemsJson: toJson(items, '[]'),
      ...(onHold !== undefined ? { onHold } : {}),
    };

    if (status) {
      updateData.status = status;
      if (status === 'Preparing' && !existing.cookingStartedAt) updateData.cookingStartedAt = new Date();
      if (status === 'Ready' && !existing.readyAt) updateData.readyAt = new Date();
      if (status === 'Served' && !existing.dispatchedAt) updateData.dispatchedAt = new Date();
    }

    const updated = await prisma.kotTicket.update({
      where: { id: existing.id },
      data: updateData,
    });

    if (existing.orderId && status) {
      await prisma.posOrder.updateMany({
        where: { id: existing.orderId, propertyId: req.propertyId },
        data: { status },
      });
    }

    const out = serializeKot(updated);
    emitPropertyEvent(req.propertyId, 'kot:updated', out);
    res.json({ success: true, item: out });
  })
);

router.post(
  '/:id/cancel',
  validateBody(z.object({ reason: z.string().trim().optional().default('Cancelled by Kitchen') })),
  asyncHandler(async (req, res) => {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.kotTicket.findFirst({
        where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { kotNumber: req.params.id }] },
      });
      if (!existing) throw new AppError('KOT ticket not found', 404);
      if (existing.status === 'Cancelled') throw new AppError('KOT is already cancelled', 409);

      const reversed = await reverseRecipeStockTx(tx, {
        propertyId: req.propertyId,
        referenceId: existing.kotNumber,
        performedBy: req.user.name,
      });

      const updated = await tx.kotTicket.update({
        where: { id: existing.id },
        data: {
          status: 'Cancelled',
          instructions: `${existing.instructions ? existing.instructions + ' | ' : ''}Cancelled: ${req.validatedBody.reason}`,
        },
      });

      return { ticket: serializeKot(updated), reversedItems: reversed.reversedItems };
    });

    emitPropertyEvent(req.propertyId, 'kot:cancelled', result.ticket);
    res.json({ success: true, item: result.ticket, reversedItems: result.reversedItems });
  })
);

export default router;
