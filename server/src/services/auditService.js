import prisma from '../config/db.js';

export async function recordAuditLog({
  propertyId = null,
  actorId = null,
  actorName = 'System',
  actorRole = 'SYSTEM',
  action,
  entityType = '',
  entityId = '',
  details = {},
  ipAddress = '',
}) {
  try {
    return await prisma.auditLog.create({
      data: {
        propertyId,
        actorId,
        actorName,
        actorRole,
        action,
        entityType,
        entityId: String(entityId || ''),
        detailsJson: JSON.stringify(details || {}),
        ipAddress,
      },
    });
  } catch (err) {
    console.warn('[AuditLog] Failed to record audit entry:', err.message);
    return null;
  }
}
