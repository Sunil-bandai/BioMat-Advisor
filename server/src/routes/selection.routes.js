import { Router } from 'express';
import {
  createSelection,
  deleteSelection,
  getSelection,
  listSelections,
} from '../controllers/selection.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { selectionLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.schemas.js';
import { createSelectionSchema, listSelectionsQuery } from '../validators/selection.schemas.js';

const router = Router();

// Suppliers have no use for rankings, and the server (not the UI) enforces that
router.use(requireAuth, requireRole('engineer', 'admin'));

router.post('/', selectionLimiter, validate(createSelectionSchema), createSelection);
router.get('/', validate(listSelectionsQuery, 'query'), listSelections);
router.get('/:id', validate(idParams, 'params'), getSelection);
router.delete('/:id', validate(idParams, 'params'), deleteSelection);

export default router;
