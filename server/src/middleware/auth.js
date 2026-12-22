import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME, verifyAccessToken } from '../utils/jwt.js';

export const protect = asyncHandler(async (req, _res, next) => {
  let token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.slice(7).trim();
  }

  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401, 'UNAUTHENTICATED');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new AppError('Your session is invalid or has expired. Please log in again.', 401, 'INVALID_TOKEN');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('Account no longer exists.', 401, 'ACCOUNT_NOT_FOUND');
  }

  if (user.accountStatus !== 'active') {
    throw new AppError('Your account is not active and cannot access this resource.', 403, 'ACCOUNT_INACTIVE');
  }

  req.user = user;
  next();
});
