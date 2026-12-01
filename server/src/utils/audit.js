import { AuditLog } from '../models/AuditLog.js';

// A failed audit write must never break the user's request, so errors are only logged.
export async function audit(req, action, userId = null, target) {
  try {
    await AuditLog.create({ userId, action, target, ip: req.ip });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
}
