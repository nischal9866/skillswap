import { z } from 'zod';
import { LEARNING_MODES, REQUEST_STATUSES } from '../constants/index.js';

export const createExchangeRequestSchema = z.object({
  recipientId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid recipient ID.'),
  offeredSkillSlug: z.string().trim().min(1, 'Select a skill you can offer.'),
  wantedSkillSlug: z.string().trim().min(1, 'Select a skill you want to learn.'),
  message: z.string().trim().max(1000).optional().default(''),
  proposedMode: z.enum(LEARNING_MODES).optional().default('Online'),
});

export const updateExchangeRequestSchema = z.object({
  status: z.enum(REQUEST_STATUSES.filter((s) => s !== 'Pending')),
});

export const listExchangeRequestsQuerySchema = z.object({
  direction: z.enum(['incoming', 'outgoing', 'all']).optional().default('all'),
  status: z.enum(REQUEST_STATUSES).optional(),
});
