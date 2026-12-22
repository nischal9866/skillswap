import { asyncHandler } from '../utils/asyncHandler.js';
import * as reviewService from '../services/reviewService.js';

export const createSessionReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user._id, req.params.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Review submitted successfully.',
    data: { review },
  });
});

export const getUserReviews = asyncHandler(async (req, res) => {
  const result = await reviewService.getReviewsForUser(req.params.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});
