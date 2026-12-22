import { asyncHandler } from '../utils/asyncHandler.js';
import * as sessionService from '../services/sessionService.js';

export const createSession = asyncHandler(async (req, res) => {
  const session = await sessionService.createSession(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Learning session proposed successfully.',
    data: { session },
  });
});

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await sessionService.listUserSessions(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data: { sessions },
  });
});

export const updateSession = asyncHandler(async (req, res) => {
  const session = await sessionService.updateSession(req.user._id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Learning session updated successfully.',
    data: { session },
  });
});
