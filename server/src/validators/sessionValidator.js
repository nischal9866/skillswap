import { z } from 'zod';
import { LEARNING_MODES, SESSION_STATUSES } from '../constants/index.js';

export const createSessionSchema = z.object({
  exchangeRequestId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid exchange request ID.'),
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(150),
  skillSlug: z.string().trim().min(1, 'Select the skill for this session.'),
  scheduledStart: z.string().datetime({ message: 'Provide a valid ISO date-time string.' }),
  durationMinutes: z.number().int().min(15).max(360),
  timezone: z.string().trim().min(1).max(64).optional().default('UTC'),
  mode: z.enum(LEARNING_MODES),
  meetingDetails: z.string().trim().max(500).optional().default(''),
});

export const updateSessionSchema = z
  .object({
    status: z.enum(SESSION_STATUSES).optional(),
    title: z.string().trim().min(3).max(150).optional(),
    scheduledStart: z.string().datetime({ message: 'Provide a valid ISO date-time string.' }).optional(),
    durationMinutes: z.number().int().min(15).max(360).optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    mode: z.enum(LEARNING_MODES).optional(),
    meetingDetails: z.string().trim().max(500).optional(),
    cancellationReason: z.string().trim().max(300).optional(),
  })
  .strict();

export const createReviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be between 1 and 5.').max(5, 'Rating must be between 1 and 5.'),
  comment: z.string().trim().max(1000).optional().default(''),
});
