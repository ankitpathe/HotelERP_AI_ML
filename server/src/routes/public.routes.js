import express from 'express';
import { z } from 'zod';
import prisma from '../config/db.js';
import env from '../config/env.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { deductRecipeStockTx } from '../services/stockService.js';
import { emitPropertyEvent } from '../services/socketService.js';
import { parseJson, toJson } from '../utils/json.js';

const router = express.Router();

const qrOrderSchema = z.object({
  propertyCode: z.string().trim().optional(),
  guestName: z.string().trim().optional().default(''),
  instructions: z.string().optional().default(''),
  items: z
    .array(
      z.object({
        code: z.string().optional().default(''),
        name: z.string().trim().min(1),
        portion: z.string().optional().default('Standard'),
        rate: z.coerce.number().nonnegative(),
        qty: z.coerce.number().int().min(1),
        isVeg: z.boolean().optional().default(true),
      })
    )
    .min(1),
});

async function resolveProperty(propertyCode) {
  const code = (propertyCode || env.defaultPropertyCode).trim();
  const prop = await prisma.property.findUnique({ where: { code } });
  if (!prop) throw new AppError(`Property "${code}" not found`, 404);
  return prop;
}

router.get(
  '/room-menu/:roomId',
  asyncHandler(async (req, res) => {
    const property = await resolveProperty(req.query.propertyCode);
    const roomNumber = String(req.params.roomId).trim();

    const [room, menuItems, recentOrders] = await Promise.all([
      prisma.room.findFirst({ where: { propertyId: property.id, roomNumber } }),
      prisma.menuItem.findMany({
        where: { propertyId: property.id, inStock: true },
        orderBy: [{ category: 'asc' }, { code: 'asc' }],
      }),
      prisma.posOrder.findMany({
        where: { propertyId: property.id, roomNumber, orderType: 'Room Delivery', status: { notIn: ['Settled', 'Cancelled'] } },
        orderBy: { createdAt: 'desc' },
        take: 3,
      }),
    ]);

    res.json({
      success: true,
      property: { name: property.name, code: property.code, currency: property.currency },
      room: room || { roomNumber, type: 'Guest Room', status: 'Occupied' },
      menuItems,
      activeOrders: recentOrders.map((o) => ({ ...o, items: parseJson(o.itemsJson, []) })),
    });
  })
);

router.post(
  '/room-menu/:roomId/orders',
  validateBody(qrOrderSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const property = await resolveProperty(data.propertyCode);
    const roomNumber = String(req.params.roomId).trim();

    const orderNo = `RM-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;
    const kotNumber = `KOT-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

    const subtotal = data.items.reduce((sum, it) => sum + it.rate * it.qty, 0);
    const taxAmount = Math.round(subtotal * 0.05 * 100) / 100;
    const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.posOrder.create({
        data: {
          propertyId: property.id,
          orderNo,
          orderType: 'Room Delivery',
          roomNumber,
          guestName: data.guestName || `Room ${roomNumber} Guest`,
          steward: 'QR Self-Order',
          status: 'KOT Fired',
          subtotal,
          taxAmount,
          totalAmount,
          itemsJson: toJson(data.items, '[]'),
          instructions: data.instructions || 'Ordered via Room QR Menu',
        },
      });

      const kot = await tx.kotTicket.create({
        data: {
          propertyId: property.id,
          kotNumber,
          orderId: order.id,
          orderNo,
          orderType: 'Room Delivery',
          destination: `Room ${roomNumber} (QR Order)`,
          roomNumber,
          steward: 'QR Self-Order',
          guestName: order.guestName,
          status: 'New',
          instructions: order.instructions,
          itemsJson: toJson(
            data.items.map((it, idx) => ({ ...it, id: `${kotNumber}-item-${idx}`, status: 'New', done: false })),
            '[]'
          ),
        },
      });

      await deductRecipeStockTx(tx, {
        propertyId: property.id,
        orderItems: data.items,
        referenceId: kotNumber,
        performedBy: 'QR Self-Order',
      });

      return { order, kot };
    });

    emitPropertyEvent(property.id, 'kot:created', { ...result.kot, items: parseJson(result.kot.itemsJson, []) });
    emitPropertyEvent(property.id, 'pos:orders:updated', { ...result.order, items: parseJson(result.order.itemsJson, []) });

    res.status(201).json({
      success: true,
      orderNo: result.order.orderNo,
      kotNumber: result.kot.kotNumber,
      totalAmount: result.order.totalAmount,
    });
  })
);

export default router;
