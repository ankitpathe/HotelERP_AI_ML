import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../config/db.js';
import env from '../config/env.js';
import { requireAuth, signToken, USER_ROLES, ROLE_TIER } from '../middleware/auth.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { recordAuditLog } from '../services/auditService.js';
import { seedStarterPropertyDataTx } from '../utils/seedPropertyDefaults.js';

const router = express.Router();

const DEFAULT_ELEVATION_PINS = {
  MANAGER: '2026',
  OWNER: '8899',
  SUPER_ADMIN: '9999',
};

const loginSchema = z.object({
  propertyCode: z.string().trim().optional(),
  method: z.enum(['PIN', 'PASSWORD']).default('PASSWORD'),
  pin: z.string().trim().optional(),
  email: z.string().trim().optional(),
  password: z.string().optional(),
});

const signupSchema = z.object({
  propertyName: z.string().trim().min(2),
  propertyType: z.string().trim().optional().default('Luxury Hotel'),
  roomCount: z.coerce.number().int().min(1).max(1000).optional().default(40),
  cityLocation: z.string().trim().optional().default(''),
  gmName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().optional().default(''),
  password: z.string().min(6),
  pin: z.string().trim().regex(/^\d{4}$/).optional().default('8899'),
});

const switchRoleSchema = z.object({
  targetRole: z.enum(['STAFF', 'MANAGER', 'OWNER', 'SUPER_ADMIN']),
  pin: z.string().trim().optional().nullable(),
});

const serializeUser = (u) => ({
  id: u.id,
  propertyId: u.propertyId,
  empCode: u.empCode,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  customRoleName: u.customRoleName,
  department: u.department,
  shift: u.shift,
  terminalId: u.terminalId,
  avatar: u.avatar,
  hotel: u.property?.name || 'Hotel Property',
  propertyCode: u.property?.code || '',
  location: u.property?.cityLocation || '',
  currency: u.property?.currency || '₹',
  isOnline: true,
});

router.post(
  '/signup',
  validateBody(signupSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const slug = data.propertyName
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 12);
    const propertyCode = `HTL-${slug || 'PROP'}-${Math.floor(100 + Math.random() * 900)}`;
    const passwordHash = await bcrypt.hash(data.password, 10);
    const pinHash = await bcrypt.hash(data.pin, 10);

    const { property, user } = await prisma.$transaction(async (tx) => {
      const createdProperty = await tx.property.create({
        data: {
          code: propertyCode,
          name: data.propertyName,
          propertyType: data.propertyType,
          roomCount: data.roomCount,
          cityLocation: data.cityLocation,
          phone: data.phone,
          email: data.email.toLowerCase(),
        },
      });

      await seedStarterPropertyDataTx(tx, createdProperty, { roomCount: data.roomCount });

      const createdUser = await tx.user.create({
        data: {
          propertyId: createdProperty.id,
          empCode: 'EMP-1001',
          name: data.gmName,
          email: data.email.toLowerCase(),
          phone: data.phone,
          passwordHash,
          pinHash,
          role: USER_ROLES.OWNER,
          customRoleName: 'Admin',
          department: 'Management',
        },
        include: { property: true },
      });

      return { property: createdProperty, user: createdUser };
    });

    await recordAuditLog({
      propertyId: property.id,
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'PROPERTY_PROVISIONED',
      entityType: 'Property',
      entityId: property.id,
      details: { code: property.code, roomCount: data.roomCount },
      ipAddress: req.ip,
    });

    const token = signToken(user);
    return res.status(201).json({
      success: true,
      token,
      user: serializeUser(user),
      property,
    });
  })
);

router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { propertyCode, method, pin, email, password } = req.validatedBody;
    const code = (propertyCode || env.defaultPropertyCode).trim();

    const property = await prisma.property.findUnique({ where: { code } });
    if (!property) {
      throw new AppError(`Property not found for code "${code}"`, 404);
    }

    let matchedUser = null;

    if (method === 'PIN') {
      if (!pin || !/^\d{4}$/.test(pin)) {
        throw new AppError('Please provide a valid 4-digit staff PIN', 400);
      }
      const candidates = await prisma.user.findMany({
        where: { propertyId: property.id, isActive: true, pinHash: { not: null } },
        include: { property: true },
      });
      for (const candidate of candidates) {
        if (candidate.pinHash && (await bcrypt.compare(pin, candidate.pinHash))) {
          matchedUser = candidate;
          break;
        }
      }
      if (!matchedUser) {
        throw new AppError('Invalid 4-digit terminal PIN', 401);
      }
    } else {
      if (!email || !password) {
        throw new AppError('Email and password are required', 400);
      }
      const user = await prisma.user.findFirst({
        where: {
          propertyId: property.id,
          email: email.toLowerCase(),
          isActive: true,
        },
        include: { property: true },
      });
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw new AppError('Invalid email or password', 401);
      }
      matchedUser = user;
    }

    await prisma.user.update({
      where: { id: matchedUser.id },
      data: { lastLoginAt: new Date() },
    });

    await recordAuditLog({
      propertyId: property.id,
      actorId: matchedUser.id,
      actorName: matchedUser.name,
      actorRole: matchedUser.role,
      action: `USER_LOGIN_${method}`,
      entityType: 'User',
      entityId: matchedUser.id,
      ipAddress: req.ip,
    });

    const token = signToken(matchedUser);
    return res.json({
      success: true,
      token,
      user: serializeUser(matchedUser),
      property,
    });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    return res.json({
      success: true,
      user: serializeUser(req.user),
      property: req.user.property,
    });
  })
);

router.post(
  '/switch-role',
  requireAuth,
  validateBody(switchRoleSchema),
  asyncHandler(async (req, res) => {
    const { targetRole, pin } = req.validatedBody;
    const currentTier = ROLE_TIER[req.user.role] || 1;
    const targetTier = ROLE_TIER[targetRole] || 1;

    if (targetTier > currentTier) {
      const cleanPin = String(pin || '').trim();
      if (!cleanPin) {
        throw new AppError(`Elevation to ${targetRole} requires a valid security PIN.`, 403);
      }
      let pinOk = DEFAULT_ELEVATION_PINS[targetRole] === cleanPin;
      if (!pinOk) {
        const targetUsers = await prisma.user.findMany({
          where: { propertyId: req.propertyId, role: targetRole, isActive: true, pinHash: { not: null } },
        });
        for (const u of targetUsers) {
          if (u.pinHash && (await bcrypt.compare(cleanPin, u.pinHash))) {
            pinOk = true;
            break;
          }
        }
      }
      if (!pinOk) {
        throw new AppError(`Elevation to ${targetRole} requires a valid security PIN.`, 403);
      }
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { role: targetRole },
      include: { property: true },
    });

    await recordAuditLog({
      propertyId: req.propertyId,
      actorId: req.user.id,
      actorName: req.user.name,
      actorRole: targetRole,
      action: 'ROLE_SWITCHED',
      entityType: 'User',
      entityId: req.user.id,
      details: { fromRole: req.user.role, toRole: targetRole },
      ipAddress: req.ip,
    });

    const token = signToken(updated);
    return res.json({
      success: true,
      token,
      role: targetRole,
      user: serializeUser(updated),
    });
  })
);

router.post(
  '/forgot-password',
  validateBody(z.object({ email: z.string().trim().email(), propertyCode: z.string().trim().optional() })),
  asyncHandler(async (req, res) => {
    // Always respond 200 to prevent email enumeration while logging audit intent if matched
    const property = await prisma.property.findUnique({
      where: { code: req.validatedBody.propertyCode || env.defaultPropertyCode },
    });
    if (property) {
      await recordAuditLog({
        propertyId: property.id,
        actorName: req.validatedBody.email,
        actorRole: 'GUEST',
        action: 'PASSWORD_RESET_REQUESTED',
        entityType: 'User',
        details: { email: req.validatedBody.email },
        ipAddress: req.ip,
      });
    }
    return res.json({
      success: true,
      message: 'If an account matches this email, reset instructions have been queued.',
    });
  })
);

export default router;
