import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function csrfOriginCheck(req, _res, next) {
  if (SAFE_METHODS.has(req.method) || env.nodeEnv === 'test') {
    return next();
  }

  const origin = req.get('origin');
  if (origin && origin !== env.clientOrigin) {
    return next(new AppError('Cross-origin request blocked.', 403, 'FORBIDDEN_ORIGIN'));
  }

  return next();
}
