import { asyncHandler } from '../utils/asyncHandler.js';
import * as matchingService from '../services/matchingService.js';

export const getMatches = asyncHandler(async (req, res) => {
  const result = await matchingService.findMatchesForUser(req.user, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getMatchForPartner = asyncHandler(async (req, res) => {
  const result = await matchingService.getMatchWithPartner(req.user, req.params.userId);
  res.status(200).json({
    success: true,
    data: result,
  });
});
