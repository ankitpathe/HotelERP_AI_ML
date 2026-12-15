import express from 'express';
import { z } from 'zod';
import prisma from '../config/db.js';
import { requireAuth, requireRoles, USER_ROLES } from '../middleware/auth.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { emitPropertyEvent } from '../services/socketService.js';
import { parseJson, toJson } from '../utils/json.js';

const router = express.Router();
router.use(requireAuth);

const serializeRoom = (r) => ({
  ...r,
  otaChannels: parseJson(r.otaChannelsJson, []),
});

const serializeRoomType = (rt) => ({
  ...rt,
  amenities: parseJson(rt.amenitiesJson, []),
});

const roomCreateSchema = z.object({
  roomNumber: z.string().trim().min(1),
  floor: z.string().trim().optional().default('Ground Floor'),
  type: z.string().trim().optional().default('Deluxe King'),
  status: z.enum(['Available', 'Occupied', 'Reserved', 'Dirty', 'Maintenance', 'Out of Order']).optional().default('Available'),
  housekeepingStatus: z.enum(['Clean', 'Dirty', 'In Progress', 'Inspection', 'Out of Order']).optional().default('Clean'),
  rate: z.coerce.number().nonnegative().optional().default(3200),
  basePrice: z.coerce.number().nonnegative().optional(),
  maxGuests: z.coerce.number().int().min(1).optional().default(2),
  bed: z.string().trim().optional().default('1 King Bed'),
  isOtaEnabled: z.boolean().optional().default(false),
  otaChannels: z.array(z.string()).optional().default([]),
  otaDynamicRate: z.coerce.number().nonnegative().optional(),
  notes: z.string().optional().default(''),
});

const roomSwapSchema = z.object({
  fromRoomNumber: z.string().trim().min(1),
  toRoomNumber: z.string().trim().min(1),
  reason: z.string().trim().optional().default('Guest Request'),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, floor, type } = req.query;
    const rooms = await prisma.room.findMany({
      where: {
        propertyId: req.propertyId,
        ...(status ? { status: String(status) } : {}),
        ...(floor ? { floor: String(floor) } : {}),
        ...(type ? { type: String(type) } : {}),
      },
      orderBy: { roomNumber: 'asc' },
    });
    res.json({ success: true, items: rooms.map(serializeRoom) });
  })
);

router.get(
  '/availability',
  asyncHandler(async (req, res) => {
    const { checkInDate, checkOutDate, roomType } = req.query;
    const rooms = await prisma.room.findMany({
      where: {
        propertyId: req.propertyId,
        status: { notIn: ['Maintenance', 'Out of Order'] },
        ...(roomType ? { type: String(roomType) } : {}),
      },
      orderBy: { roomNumber: 'asc' },
    });

    if (!checkInDate || !checkOutDate) {
      const available = rooms.filter((r) => r.status === 'Available');
      return res.json({ success: true, items: available.map(serializeRoom) });
    }

    const reqIn = String(checkInDate);
    const reqOut = String(checkOutDate);

    const overlappingBookings = await prisma.booking.findMany({
      where: {
        propertyId: req.propertyId,
        status: { in: ['Reserved', 'Confirmed', 'Guaranteed', 'Checked-In'] },
        roomNumber: { not: 'Unassigned' },
        AND: [{ checkInDate: { lt: reqOut } }, { checkOutDate: { gt: reqIn } }],
      },
      select: { roomNumber: true },
    });

    const busyNumbers = new Set(overlappingBookings.map((b) => b.roomNumber));
    const available = rooms.filter((r) => !busyNumbers.has(r.roomNumber));
    return res.json({ success: true, items: available.map(serializeRoom) });
  })
);

router.post(
  '/',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  validateBody(roomCreateSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const room = await prisma.room.create({
      data: {
        propertyId: req.propertyId,
        roomNumber: data.roomNumber,
        floor: data.floor,
        type: data.type,
        status: data.status,
        housekeepingStatus: data.housekeepingStatus,
        rate: data.rate,
        basePrice: data.basePrice ?? data.rate,
        maxGuests: data.maxGuests,
        bed: data.bed,
        isOtaEnabled: data.isOtaEnabled,
        otaChannelsJson: toJson(data.otaChannels, '[]'),
        otaDynamicRate: data.otaDynamicRate ?? data.rate,
        notes: data.notes,
      },
    });
    const out = serializeRoom(room);
    emitPropertyEvent(req.propertyId, 'rooms:updated', out);
    res.status(201).json({ success: true, item: out });
  })
);

router.patch(
  '/:id',
  validateBody(roomCreateSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.room.findFirst({
      where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { roomNumber: req.params.id }] },
    });
    if (!existing) throw new AppError('Room not found', 404);

    const { otaChannels, ...rest } = req.validatedBody;
    const updated = await prisma.room.update({
      where: { id: existing.id },
      data: {
        ...rest,
        ...(otaChannels !== undefined ? { otaChannelsJson: toJson(otaChannels, '[]') } : {}),
      },
    });

    const out = serializeRoom(updated);
    emitPropertyEvent(req.propertyId, 'rooms:updated', out);
    res.json({ success: true, item: out });
  })
);

router.delete(
  '/:id',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  asyncHandler(async (req, res) => {
    const existing = await prisma.room.findFirst({
      where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { roomNumber: req.params.id }] },
    });
    if (!existing) throw new AppError('Room not found', 404);

    await prisma.room.delete({ where: { id: existing.id } });
    emitPropertyEvent(req.propertyId, 'rooms:deleted', { id: existing.id, roomNumber: existing.roomNumber });
    res.json({ success: true });
  })
);

router.post(
  '/swap',
  validateBody(roomSwapSchema),
  asyncHandler(async (req, res) => {
    const { fromRoomNumber, toRoomNumber, reason } = req.validatedBody;
    if (fromRoomNumber === toRoomNumber) {
      throw new AppError('Source and destination rooms must differ', 400);
    }

    const result = await prisma.$transaction(async (tx) => {
      const fromRoom = await tx.room.findFirst({
        where: { propertyId: req.propertyId, roomNumber: fromRoomNumber },
      });
      const toRoom = await tx.room.findFirst({
        where: { propertyId: req.propertyId, roomNumber: toRoomNumber },
      });

      if (!fromRoom || !toRoom) throw new AppError('One or both rooms do not exist', 404);
      if (toRoom.status === 'Occupied') throw new AppError(`Room ${toRoomNumber} is already occupied`, 409);

      const updatedTo = await tx.room.update({
        where: { id: toRoom.id },
        data: {
          status: 'Occupied',
          currentGuestName: fromRoom.currentGuestName,
          currentGuestPhone: fromRoom.currentGuestPhone,
          currentBookingId: fromRoom.currentBookingId,
          notes: `Swapped from Room ${fromRoomNumber}: ${reason}`,
        },
      });

      const updatedFrom = await tx.room.update({
        where: { id: fromRoom.id },
        data: {
          status: 'Dirty',
          housekeepingStatus: 'Dirty',
          currentGuestName: null,
          currentGuestPhone: null,
          currentBookingId: null,
          notes: `Room swapped to Room ${toRoomNumber}. Reason: ${reason}`,
        },
      });

      if (fromRoom.currentBookingId) {
        await tx.booking.update({
          where: { id: fromRoom.currentBookingId },
          data: { roomId: toRoom.id, roomNumber: toRoom.roomNumber, roomType: toRoom.type },
        });
      }

      return { fromRoom: serializeRoom(updatedFrom), toRoom: serializeRoom(updatedTo) };
    });

    emitPropertyEvent(req.propertyId, 'rooms:swapped', result);
    res.json({ success: true, ...result });
  })
);

// Room Types sub-endpoints
router.get(
  ['/types', '/types/list'],
  asyncHandler(async (req, res) => {
    const items = await prisma.roomType.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { baseRate: 'asc' },
    });
    res.json({ success: true, items: items.map(serializeRoomType) });
  })
);

router.post(
  '/types',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  validateBody(
    z.object({
      name: z.string().trim().min(1),
      baseRate: z.coerce.number().nonnegative(),
      otaRate: z.coerce.number().nonnegative().optional(),
      maxGuests: z.coerce.number().int().min(1).optional().default(2),
      bedType: z.string().trim().optional().default('1 King Bed'),
      amenities: z.array(z.string()).optional().default([]),
    })
  ),
  asyncHandler(async (req, res) => {
    const { amenities, otaRate, ...rest } = req.validatedBody;
    const rt = await prisma.roomType.create({
      data: {
        propertyId: req.propertyId,
        ...rest,
        otaRate: otaRate ?? rest.baseRate,
        amenitiesJson: toJson(amenities, '[]'),
      },
    });
    res.status(201).json({ success: true, item: serializeRoomType(rt) });
  })
);

export default router;
