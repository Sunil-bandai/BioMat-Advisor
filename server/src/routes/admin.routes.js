import { Router } from 'express';
import {
  listAudit,
  listSuppliers,
  listUsers,
  setSupplierVerification,
  setUserStatus,
} from '../controllers/admin.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  listAuditQuery,
  listSuppliersQuery,
  listUsersQuery,
  setStatusSchema,
  setVerificationSchema,
} from '../validators/admin.schemas.js';
import { idParams } from '../validators/common.schemas.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/users', validate(listUsersQuery, 'query'), listUsers);
router.patch('/users/:id/status', validate(idParams, 'params'), validate(setStatusSchema), setUserStatus);

router.get('/suppliers', validate(listSuppliersQuery, 'query'), listSuppliers);
router.patch(
  '/suppliers/:id/verification',
  validate(idParams, 'params'),
  validate(setVerificationSchema),
  setSupplierVerification,
);

// Read-only on purpose: there is no route to edit or delete audit records
router.get('/audit', validate(listAuditQuery, 'query'), listAudit);

export default router;
