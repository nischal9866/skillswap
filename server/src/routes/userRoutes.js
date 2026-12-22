import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import * as skillController from '../controllers/skillController.js';
import * as reviewController from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { objectIdParamSchema, updateProfileSchema } from '../validators/userValidator.js';
import { addOfferedSkillSchema, addWantedSkillSchema, updateSkillSchema } from '../validators/skillValidator.js';

const router = Router();

router.get('/me', protect, userController.getMyProfile);
router.patch('/me', protect, validateRequest({ body: updateProfileSchema }), userController.updateMyProfile);

router.post(
  '/me/skills/offered',
  protect,
  validateRequest({ body: addOfferedSkillSchema }),
  skillController.addOfferedSkill
);
router.post(
  '/me/skills/wanted',
  protect,
  validateRequest({ body: addWantedSkillSchema }),
  skillController.addWantedSkill
);
router.patch(
  '/me/skills/:id',
  protect,
  validateRequest({ params: objectIdParamSchema, body: updateSkillSchema }),
  skillController.updateSkill
);
router.delete(
  '/me/skills/:id',
  protect,
  validateRequest({ params: objectIdParamSchema }),
  skillController.deleteSkill
);

router.get('/:id/reviews', validateRequest({ params: objectIdParamSchema }), reviewController.getUserReviews);
router.get('/:id', validateRequest({ params: objectIdParamSchema }), userController.getPublicProfile);

export default router;
