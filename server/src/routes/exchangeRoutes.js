import { Router } from 'express';
import * as exchangeController from '../controllers/exchangeController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { objectIdParamSchema } from '../validators/userValidator.js';
import {
  createExchangeRequestSchema,
  listExchangeRequestsQuerySchema,
  updateExchangeRequestSchema,
} from '../validators/exchangeValidator.js';

const router = Router();

router.use(protect);
router.post('/', validateRequest({ body: createExchangeRequestSchema }), exchangeController.createExchangeRequest);
router.get('/', validateRequest({ query: listExchangeRequestsQuerySchema }), exchangeController.listExchangeRequests);
router.get('/:id', validateRequest({ params: objectIdParamSchema }), exchangeController.getExchangeRequest);
router.patch(
  '/:id',
  validateRequest({ params: objectIdParamSchema, body: updateExchangeRequestSchema }),
  exchangeController.updateExchangeRequest
);

export default router;
