import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import prisma from '../config/db.js';

export const USER_ROLES = {
  STAFF: 'STAFF',
  MANAGER: 'MANAGER',
  OWNER: 'OWNER',
  SUPER_ADMIN: 'SUPER_ADMIN',
};

export const ROLE_TIER = {
  STAFF: 1,
  MANAGER: 2,
  OWNER: 3,
  SUPER_ADMIN: 4,
};

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      propertyId: user.propertyId,
      role: user.role,
      empCode: user.empCode,
      name: user.name,
      email: user.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ success: false, error: 'Authentication token required' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: { property: true },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: 'Invalid or inactive user session' });
    }

    req.user = user;
    // Super Admin can optionally inspect a target tenant via X-Property-Id header
    const headerPropId = req.headers['x-property-id'];
    req.propertyId =
      user.role === USER_ROLES.SUPER_ADMIN && typeof headerPropId === 'string' && headerPropId.trim()
        ? headerPropId.trim()
        : user.propertyId;

    return next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid or expired authentication token' });
  }
}

export function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }
    if (req.user.role === USER_ROLES.SUPER_ADMIN || allowedRoles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({
      success: false,
      error: `Access denied: requires one of [${allowedRoles.join(', ')}]`,
    });
  };
}
