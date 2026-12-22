import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizePublicUser } from '../services/matchingService.js';

export const getMyProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'fullName',
    'avatarUrl',
    'bio',
    'location',
    'languages',
    'preferredMode',
    'timezone',
    'availability',
    'discoverable',
    'onboardingCompleted',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: updated },
  });
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-email');
  if (!user || user.accountStatus !== 'active') {
    throw new AppError('User profile not found.', 404, 'USER_NOT_FOUND');
  }

  const isSelf = req.user && String(req.user._id) === String(user._id);
  if (!user.discoverable && !isSelf) {
    throw new AppError('This user profile is private.', 403, 'PROFILE_PRIVATE');
  }

  res.status(200).json({
    success: true,
    data: { user: sanitizePublicUser(user) },
  });
});
