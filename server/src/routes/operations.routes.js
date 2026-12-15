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

const housekeepingSchema = z.object({
  roomNumber: z.string().trim().min(1),
  roomType: z.string().trim().optional().default('Deluxe King'),
  floor: z.string().trim().optional().default('Ground Floor'),
  status: z.enum(['Clean', 'Dirty', 'In Progress', 'Inspection', 'Out of Order']),
  priority: z.string().trim().optional().default('Regular'),
  assignedTo: z.string().trim().optional().default(''),
  notes: z.string().optional().default(''),
});

const maintenanceSchema = z.object({
  area: z.string().trim().optional().default('Guest Rooms'),
  roomNumber: z.string().trim().optional().default(''),
  assetType: z.string().trim().optional().default('General'),
  brand: z.string().trim().optional().default(''),
  model: z.string().trim().optional().default(''),
  serialNo: z.string().trim().optional().default(''),
  title: z.string().trim().min(1),
  description: z.string().optional().default(''),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional().default('Medium'),
  status: z.enum(['Pending', 'In Progress', 'Resolved', 'Closed']).optional().default('Pending'),
  assignedTo: z.string().trim().optional().default(''),
  partsUsed: z.array(z.any()).optional().default([]),
  resolutionDetails: z.string().optional().default(''),
});

// Housekeeping
router.get(
  '/housekeeping',
  asyncHandler(async (req, res) => {
    const tasks = await prisma.housekeepingTask.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { roomNumber: 'asc' },
    });
    res.json({ success: true, items: tasks });
  })
);

router.post(
  '/housekeeping',
  validateBody(housekeepingSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const now = new Date();

    const task = await prisma.$transaction(async (tx) => {
      const upserted = await tx.housekeepingTask.upsert({
        where: { propertyId_roomNumber: { propertyId: req.propertyId, roomNumber: data.roomNumber } },
        update: {
          status: data.status,
          priority: data.priority,
          assignedTo: data.assignedTo,
          notes: data.notes,
          ...(data.status === 'In Progress' ? { startedAt: now } : {}),
          ...(data.status === 'Clean' ? { completedAt: now } : {}),
        },
        create: {
          propertyId: req.propertyId,
          ...data,
          ...(data.status === 'In Progress' ? { startedAt: now } : {}),
          ...(data.status === 'Clean' ? { completedAt: now } : {}),
        },
      });

      const roomStatusUpdate =
        data.status === 'Out of Order'
          ? 'Maintenance'
          : data.status === 'Clean'
          ? 'Available'
          : data.status === 'Dirty'
          ? 'Dirty'
          : undefined;

      await tx.room.updateMany({
        where: {
          propertyId: req.propertyId,
          roomNumber: data.roomNumber,
          ...(roomStatusUpdate === 'Available' ? { status: { not: 'Occupied' } } : {}),
        },
        data: {
          housekeepingStatus: data.status,
          ...(roomStatusUpdate ? { status: roomStatusUpdate } : {}),
        },
      });

      return upserted;
    });

    emitPropertyEvent(req.propertyId, 'housekeeping:updated', task);
    res.status(201).json({ success: true, item: task });
  })
);

// Maintenance & Engineering
const serializeMaintenance = (m) => ({
  ...m,
  partsUsed: parseJson(m.partsUsedJson, []),
});

router.get(
  '/maintenance',
  asyncHandler(async (req, res) => {
    const requests = await prisma.maintenanceRequest.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, items: requests.map(serializeMaintenance) });
  })
);

router.post(
  '/maintenance',
  validateBody(maintenanceSchema),
  asyncHandler(async (req, res) => {
    const { partsUsed, ...rest } = req.validatedBody;
    const code = `MR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const created = await prisma.$transaction(async (tx) => {
      const reqItem = await tx.maintenanceRequest.create({
        data: {
          propertyId: req.propertyId,
          code,
          ...rest,
          partsUsedJson: toJson(partsUsed, '[]'),
        },
      });

      if (rest.roomNumber && rest.priority === 'Critical') {
        await tx.room.updateMany({
          where: { propertyId: req.propertyId, roomNumber: rest.roomNumber, status: { not: 'Occupied' } },
          data: { status: 'Maintenance', housekeepingStatus: 'Out of Order' },
        });
      }

      return reqItem;
    });

    const out = serializeMaintenance(created);
    emitPropertyEvent(req.propertyId, 'maintenance:updated', out);
    res.status(201).json({ success: true, item: out });
  })
);

router.patch(
  '/maintenance/:id',
  validateBody(maintenanceSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.maintenanceRequest.findFirst({
      where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { code: req.params.id }] },
    });
    if (!existing) throw new AppError('Maintenance request not found', 404);

    const { partsUsed, ...rest } = req.validatedBody;
    const updated = await prisma.maintenanceRequest.update({
      where: { id: existing.id },
      data: {
        ...rest,
        ...(partsUsed ? { partsUsedJson: toJson(partsUsed, '[]') } : {}),
      },
    });

    if ((updated.status === 'Resolved' || updated.status === 'Closed') && updated.roomNumber) {
      await prisma.room.updateMany({
        where: { propertyId: req.propertyId, roomNumber: updated.roomNumber, status: 'Maintenance' },
        data: { status: 'Dirty', housekeepingStatus: 'Dirty' },
      });
    }

    const out = serializeMaintenance(updated);
    emitPropertyEvent(req.propertyId, 'maintenance:updated', out);
    res.json({ success: true, item: out });
  })
);

export default router;
