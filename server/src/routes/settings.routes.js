import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../config/db.js';
import { requireAuth, requireRoles, USER_ROLES } from '../middleware/auth.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { parseJson, toJson } from '../utils/json.js';

const router = express.Router();
router.use(requireAuth);

const createStaffSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().optional().default(''),
  password: z.string().min(6).optional().default('Password@123'),
  pin: z.string().trim().regex(/^\d{4}$/).optional().default('1234'),
  role: z.enum(['STAFF', 'MANAGER', 'OWNER']).optional().default('STAFF'),
  customRoleName: z.string().trim().optional().default('Front Office'),
  department: z.string().trim().optional().default('Front Office'),
  shift: z.string().trim().optional().default('General Shift (09:00 AM - 06:00 PM)'),
  isActive: z.boolean().optional().default(true),
});

// Staff directory
router.get(
  '/staff',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  asyncHandler(async (req, res) => {
    const users = await prisma.user.findMany({
      where: { propertyId: req.propertyId, role: { not: USER_ROLES.SUPER_ADMIN } },
      select: {
        id: true,
        empCode: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        customRoleName: true,
        department: true,
        shift: true,
        terminalId: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ success: true, items: users });
  })
);

router.post(
  '/staff',
  requireRoles(USER_ROLES.OWNER),
  validateBody(createStaffSchema),
  asyncHandler(async (req, res) => {
    const { password, pin, ...rest } = req.validatedBody;
    const passwordHash = await bcrypt.hash(password, 10);
    const pinHash = await bcrypt.hash(pin, 10);
    const empCode = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

    const user = await prisma.user.create({
      data: {
        propertyId: req.propertyId,
        empCode,
        ...rest,
        email: rest.email.toLowerCase(),
        passwordHash,
        pinHash,
      },
      select: {
        id: true,
        empCode: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        customRoleName: true,
        department: true,
        shift: true,
        isActive: true,
      },
    });
    res.status(201).json({ success: true, item: user });
  })
);

// Roles & Permission Matrix
router.get(
  '/roles',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  asyncHandler(async (req, res) => {
    const roles = await prisma.role.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { createdAt: 'asc' },
    });
    res.json({
      success: true,
      items: roles.map((r) => ({ ...r, permissions: parseJson(r.permissionsJson, {}) })),
    });
  })
);

router.post(
  '/roles',
  requireRoles(USER_ROLES.OWNER),
  validateBody(
    z.object({
      name: z.string().trim().min(2),
      color: z.string().trim().optional().default('blue'),
      description: z.string().optional().default(''),
      permissions: z.record(z.any()).optional().default({}),
      status: z.enum(['Active', 'Inactive']).optional().default('Active'),
    })
  ),
  asyncHandler(async (req, res) => {
    const { permissions, ...rest } = req.validatedBody;
    const role = await prisma.role.upsert({
      where: { propertyId_name: { propertyId: req.propertyId, name: rest.name } },
      update: { ...rest, permissionsJson: toJson(permissions, '{}') },
      create: { propertyId: req.propertyId, ...rest, permissionsJson: toJson(permissions, '{}') },
    });
    res.status(201).json({ success: true, item: { ...role, permissions: parseJson(role.permissionsJson, {}) } });
  })
);

// Property Settings by Section
router.get(
  '/settings/:section',
  asyncHandler(async (req, res) => {
    const setting = await prisma.propertySetting.findUnique({
      where: { propertyId_section: { propertyId: req.propertyId, section: req.params.section } },
    });
    res.json({
      success: true,
      section: req.params.section,
      data: setting ? parseJson(setting.dataJson, {}) : {},
    });
  })
);

router.put(
  '/settings/:section',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  asyncHandler(async (req, res) => {
    if (!req.body || typeof req.body !== 'object') {
      throw new AppError('Settings payload must be a JSON object', 400);
    }
    const saved = await prisma.propertySetting.upsert({
      where: { propertyId_section: { propertyId: req.propertyId, section: req.params.section } },
      update: { dataJson: toJson(req.body, '{}') },
      create: { propertyId: req.propertyId, section: req.params.section, dataJson: toJson(req.body, '{}') },
    });
    res.json({ success: true, section: saved.section, data: parseJson(saved.dataJson, {}) });
  })
);

// Super Admin APIs (Plug-ready for external Super Admin UI)
router.get(
  '/admin/properties',
  requireRoles(USER_ROLES.SUPER_ADMIN),
  asyncHandler(async (_req, res) => {
    const properties = await prisma.property.findMany({
      include: { _count: { select: { rooms: true, users: true, bookings: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, items: properties });
  })
);

router.get(
  '/admin/audit-logs',
  requireRoles(USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN),
  asyncHandler(async (req, res) => {
    const where = req.user.role === USER_ROLES.SUPER_ADMIN ? {} : { propertyId: req.propertyId };
    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    res.json({
      success: true,
      items: logs.map((l) => ({ ...l, details: parseJson(l.detailsJson, {}) })),
    });
  })
);

export default router;
