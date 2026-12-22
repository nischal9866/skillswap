import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as skillService from '../services/skillService.js';

export const listSkills = asyncHandler(async (req, res) => {
  const { search = '', category = '' } = req.query;
  const skills = await skillService.listCatalogueSkills({ search, category });

  res.status(200).json({
    success: true,
    data: { skills },
  });
});

export const listPublicSkillHighlights = asyncHandler(async (req, res) => {
  const { search = '', category = '' } = req.query;
  const query = {
    accountStatus: 'active',
    discoverable: true,
    'skillsOffered.0': { $exists: true },
  };

  if (category) {
    query['skillsOffered.category'] = category;
  }

  if (search.trim()) {
    const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query['skillsOffered.skillName'] = new RegExp(safe, 'i');
  }

  const users = await User.find(query)
    .select('fullName avatarUrl location preferredMode languages reputation skillsOffered skillsWanted createdAt')
    .sort({ 'reputation.averageRating': -1, createdAt: -1 })
    .limit(24);

  res.status(200).json({
    success: true,
    data: { profiles: users },
  });
});

export const addOfferedSkill = asyncHandler(async (req, res) => {
  const user = await skillService.addOfferedSkill(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Offered skill added successfully.',
    data: { user },
  });
});

export const addWantedSkill = asyncHandler(async (req, res) => {
  const user = await skillService.addWantedSkill(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Wanted skill added successfully.',
    data: { user },
  });
});

export const updateSkill = asyncHandler(async (req, res) => {
  const user = await skillService.updateUserSkill(req.user._id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Skill updated successfully.',
    data: { user },
  });
});

export const deleteSkill = asyncHandler(async (req, res) => {
  const user = await skillService.deleteUserSkill(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Skill removed successfully.',
    data: { user },
  });
});
