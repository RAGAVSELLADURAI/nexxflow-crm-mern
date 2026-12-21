const AuditLog = require('../models/AuditLog');

const logAudit = async ({ req, action, entityType, entityId, metadata = {} }) => {
  try {
    await AuditLog.create({
      organizationId: req.user?.organizationId,
      userId: req.user?._id,
      action,
      entityType,
      entityId: entityId ? String(entityId) : undefined,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || 'unknown',
      metadata,
    });
  } catch (err) {
    // Non-blocking audit logging
  }
};

module.exports = logAudit;
