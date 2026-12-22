import { z } from 'zod';
import { DAYS_OF_WEEK, LEARNING_MODES, TIME_SLOTS } from '../constants/index.js';

export const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format.'),
});

export const userIdParamSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID format.'),
});

const availabilityItemSchema = z.object({
  day: z.enum(DAYS_OF_WEEK),
  slot: z.enum(TIME_SLOTS),
});

export const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(2).max(100).optional(),
    avatarUrl: z
      .string()
      .trim()
      .max(500)
      .refine((val) => val === '' || /^https?:\/\/.+/i.test(val), 'Avatar URL must start with http:// or https://.')
      .optional(),
    bio: z.string().trim().max(600).optional(),
    location: z
      .object({
        city: z.string().trim().max(100).optional(),
        country: z.string().trim().max(100).optional(),
      })
      .optional(),
    languages: z
      .array(z.string().trim().min(1).max(50))
      .max(10, 'Maximum 10 languages allowed.')
      .optional(),
    preferredMode: z.enum(LEARNING_MODES).optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    availability: z.array(availabilityItemSchema).max(21).optional(),
    discoverable: z.boolean().optional(),
    onboardingCompleted: z.boolean().optional(),
  })
  .strict();
