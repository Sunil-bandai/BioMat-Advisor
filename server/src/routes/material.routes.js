import { Router } from 'express';
import {
  compareMaterials,
  createMaterial,
  deleteMaterial,
  getMaterial,
  listMaterials,
  updateMaterial,
} from '../controllers/material.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.schemas.js';
import { compareMaterialsQuery, listMaterialsQuery, materialSchema } from '../validators/material.schemas.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(listMaterialsQuery, 'query'), listMaterials);
// Must stay above '/:id', otherwise "compare" would be read as an id and rejected
router.get('/compare', validate(compareMaterialsQuery, 'query'), compareMaterials);
router.get('/:id', validate(idParams, 'params'), getMaterial);

// Writes: admin only. Role check first, so non-admins never reach validation.
router.post('/', requireRole('admin'), validate(materialSchema), createMaterial);
router.put('/:id', requireRole('admin'), validate(idParams, 'params'), validate(materialSchema), updateMaterial);
router.delete('/:id', requireRole('admin'), validate(idParams, 'params'), deleteMaterial);

export default router;
