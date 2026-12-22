import { Router } from 'express';
import { getDbStatus } from '../config/db.js';
import { env } from '../config/env.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import skillRoutes from './skillRoutes.js';
import matchRoutes from './matchRoutes.js';
import exchangeRoutes from './exchangeRoutes.js';
import sessionRoutes from './sessionRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'SkillSwap API is running',
    data: {
      environment: env.nodeEnv,
      database: getDbStatus(),
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/skills', skillRoutes);
router.use('/matches', matchRoutes);
router.use('/exchange-requests', exchangeRoutes);
router.use('/sessions', sessionRoutes);

export default router;
