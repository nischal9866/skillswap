import { z } from 'zod';
import { LEARNING_MODES, PROFICIENCY_LEVELS, SKILL_CATEGORIES } from '../constants/index.js';

export const addOfferedSkillSchema = z.object({
  skillName: z.string().trim().min(2, 'Skill name must be at least 2 characters.').max(100),
  category: z.enum(SKILL_CATEGORIES),
  proficiencyLevel: z.enum(PROFICIENCY_LEVELS),
  description: z.string().trim().max(400).optional().default(''),
  preferredFormat: z.enum(LEARNING_MODES).optional().default('Online'),
});

export const addWantedSkillSchema = z.object({
  skillName: z.string().trim().min(2, 'Skill name must be at least 2 characters.').max(100),
  category: z.enum(SKILL_CATEGORIES),
  currentLevel: z.enum(PROFICIENCY_LEVELS),
  learningGoal: z.string().trim().max(400).optional().default(''),
});

export const updateSkillSchema = z
  .object({
    skillName: z.string().trim().min(2).max(100).optional(),
    category: z.enum(SKILL_CATEGORIES).optional(),
    proficiencyLevel: z.enum(PROFICIENCY_LEVELS).optional(),
    currentLevel: z.enum(PROFICIENCY_LEVELS).optional(),
    description: z.string().trim().max(400).optional(),
    learningGoal: z.string().trim().max(400).optional(),
    preferredFormat: z.enum(LEARNING_MODES).optional(),
  })
  .strict();
