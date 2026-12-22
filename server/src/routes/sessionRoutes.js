import { Router } from 'express';
import * as sessionController from '../controllers/sessionController.js';
import * as reviewController from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { objectIdParamSchema } from '../validators/userValidator.js';
import { createReviewSchema, createSessionSchema, updateSessionSchema } from '../validators/sessionValidator.js';

const router = Router();

router.use(protect);
router.post('/', validateRequest({ body: createSessionSchema }), sessionController.createSession);
router.get('/', sessionController.listSessions);
router.patch(
  '/:id',
  validateRequest({ params: objectIdParamSchema, body: updateSessionSchema }),
  sessionController.updateSession
);
router.post(
  '/:id/reviews',
  validateRequest({ params: objectIdParamSchema, body: createReviewSchema }),
  reviewController.createSessionReview
);

export default router;
