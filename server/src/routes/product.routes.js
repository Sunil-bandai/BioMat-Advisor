import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  listMine,
  listOffers,
  updateProduct,
} from '../controllers/product.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { productLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.schemas.js';
import { createProductSchema, listProductsQuery, updateProductSchema } from '../validators/product.schemas.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(listProductsQuery, 'query'), listOffers);
// Must stay above any '/:id' GET route
router.get('/mine', requireRole('supplier'), listMine);

// Writes: suppliers only. The controller also checks that the supplier is verified.
router.post('/', requireRole('supplier'), productLimiter, validate(createProductSchema), createProduct);
router.put('/:id', requireRole('supplier'), productLimiter, validate(idParams, 'params'), validate(updateProductSchema), updateProduct);
router.delete('/:id', requireRole('supplier'), productLimiter, validate(idParams, 'params'), deleteProduct);

export default router;
