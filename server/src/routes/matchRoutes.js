import { Router } from 'express';
import * as matchController from '../controllers/matchController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { userIdParamSchema } from '../validators/userValidator.js';

const router = Router();

router.use(protect);
router.get('/', matchController.getMatches);
router.get('/:userId', validateRequest({ params: userIdParamSchema }), matchController.getMatchForPartner);

export default router;
