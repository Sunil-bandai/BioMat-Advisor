import { Router } from 'express';
import { getMyProfile, saveMyProfile } from '../controllers/supplier.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { productLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { profileSchema } from '../validators/supplier.schemas.js';

const router = Router();

router.use(requireAuth, requireRole('supplier'));

router.get('/me', getMyProfile);
router.put('/me', productLimiter, validate(profileSchema), saveMyProfile);

export default router;
