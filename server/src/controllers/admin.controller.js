import { User } from '../models/User.js';
import { Supplier } from '../models/Supplier.js';
import { AuditLog } from '../models/AuditLog.js';
import { HttpError } from '../utils/httpError.js';
import { audit } from '../utils/audit.js';

const toAdminJSON = (u) => ({
  id: u._id.toString(),
  name: u.name,
  email: u.email,
  role: u.role,
  status: u.status,
  createdAt: u.createdAt,
});

export async function listUsers(req, res) {
  const { role, status, page, limit } = req.valid.query;
  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, data: { users: users.map(toAdminJSON), total, page, limit } });
}

export async function setUserStatus(req, res) {
  const { id } = req.valid.params;
  const { status } = req.body;

  if (id === req.user.id) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'You cannot change your own status');
  }
  const target = await User.findById(id);
  if (!target) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  if (target.role === 'admin') {
    throw new HttpError(403, 'FORBIDDEN', 'Admin accounts cannot be blocked from here');
  }

  // updateOne avoids re-validating fields (such as the hidden passwordHash) we never loaded
  await User.updateOne({ _id: target._id }, { $set: { status } });
  await audit(req, status === 'blocked' ? 'USER_BLOCK' : 'USER_UNBLOCK', req.user._id, `user:${id}`);

  res.json({ success: true, data: { user: { ...toAdminJSON(target), status } } });
}

const toAdminSupplierJSON = (s) => ({
  id: s.id,
  company: s.company,
  verified: s.verified,
  createdAt: s.createdAt,
  owner: s.userId ? { name: s.userId.name, email: s.userId.email, status: s.userId.status } : null,
});

export async function listSuppliers(req, res) {
  const { verified, page, limit } = req.valid.query;
  const filter = {};
  if (verified) filter.verified = verified === 'true';

  const [docs, total] = await Promise.all([
    Supplier.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('userId', 'name email status'),
    Supplier.countDocuments(filter),
  ]);

  res.json({ success: true, data: { suppliers: docs.map(toAdminSupplierJSON), total, page, limit } });
}

export async function setSupplierVerification(req, res) {
  const { id } = req.valid.params;
  const { verified } = req.body;

  const supplier = await Supplier.findById(id).populate('userId', 'name email status');
  if (!supplier) throw new HttpError(404, 'NOT_FOUND', 'Supplier not found');

  await Supplier.updateOne({ _id: supplier._id }, { $set: { verified } });
  await audit(req, verified ? 'SUPPLIER_VERIFY' : 'SUPPLIER_UNVERIFY', req.user._id, `supplier:${id}`);

  supplier.verified = verified;
  res.json({ success: true, data: { supplier: toAdminSupplierJSON(supplier) } });
}

export async function listAudit(req, res) {
  const { action, page, limit } = req.valid.query;
  const filter = {};
  if (action) filter.action = action;

  const [docs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('userId', 'name email'),
    AuditLog.countDocuments(filter),
  ]);

  const logs = docs.map((d) => ({
    id: d.id,
    action: d.action,
    target: d.target ?? null,
    ip: d.ip ?? null,
    createdAt: d.createdAt,
    user: d.userId ? { name: d.userId.name, email: d.userId.email } : null,
  }));

  res.json({ success: true, data: { logs, total, page, limit } });
}
