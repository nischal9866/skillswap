import Review from '../models/Review.js';
import Session from '../models/Session.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export async function createReview(reviewerId, sessionId, { rating, comment }) {
  const session = await Session.findById(sessionId);
  if (!session) {
    throw new AppError('Learning session not found.', 404, 'SESSION_NOT_FOUND');
  }

  const isParticipant = session.participants.some((p) => String(p) === String(reviewerId));
  if (!isParticipant) {
    throw new AppError('Only session participants can submit a review.', 403, 'FORBIDDEN');
  }

  if (session.status !== 'Completed') {
    throw new AppError('Reviews can only be submitted after a session is completed.', 400, 'SESSION_NOT_COMPLETED');
  }

  const revieweeId = session.participants.find((p) => String(p) !== String(reviewerId));
  if (!revieweeId || String(revieweeId) === String(reviewerId)) {
    throw new AppError('You cannot review yourself.', 400, 'SELF_REVIEW_NOT_ALLOWED');
  }

  const existing = await Review.findOne({ session: session._id, reviewer: reviewerId });
  if (existing) {
    throw new AppError('You have already reviewed this session.', 409, 'DUPLICATE_REVIEW');
  }

  const review = await Review.create({
    session: session._id,
    reviewer: reviewerId,
    reviewee: revieweeId,
    rating,
    comment: comment || '',
  });

  await recalculateUserReputation(revieweeId);

  return review.populate([
    { path: 'reviewer', select: 'fullName avatarUrl' },
    { path: 'session', select: 'title skillName scheduledStart' },
  ]);
}

export async function recalculateUserReputation(userId) {
  const stats = await Review.aggregate([
    { $match: { reviewee: userId } },
    {
      $group: {
        _id: '$reviewee',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const summary = stats[0]
    ? {
        averageRating: Number(stats[0].averageRating.toFixed(2)),
        reviewCount: stats[0].reviewCount,
      }
    : { averageRating: 0, reviewCount: 0 };

  await User.findByIdAndUpdate(userId, { reputation: summary });
  return summary;
}

export async function getReviewsForUser(userId) {
  const user = await User.findById(userId).select('fullName reputation');
  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  const reviews = await Review.find({ reviewee: userId })
    .populate('reviewer', 'fullName avatarUrl')
    .populate('session', 'title skillName scheduledStart')
    .sort({ createdAt: -1 });

  return {
    reputation: user.reputation,
    reviews,
  };
}
