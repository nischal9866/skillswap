import mongoose from 'mongoose';
import { env } from '../config/env.js';

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred.';
  let details = err.details || null;

  // Mongoose invalid ObjectId
  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid identifier provided for ${err.path}.`;
    details = null;
  }

  // Mongoose validation error
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = details[0]?.message || 'Validation failed.';
  }

  // MongoDB duplicate key error
  if (err?.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_ENTRY';
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('email')) {
      message = 'An account with this email address already exists.';
    } else if (keys.includes('session') && keys.includes('reviewer')) {
      message = 'You have already submitted a review for this session.';
    } else if (keys.includes('sender') && keys.includes('recipient')) {
      message = 'An active exchange request already exists for these skills.';
    } else {
      message = 'A conflicting record already exists.';
    }
    details = null;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = 'Your session is invalid or has expired.';
  }

  // Never leak stack traces or internal server details for unexpected 500 errors
  if (statusCode >= 500 && !err.isOperational) {
    if (env.nodeEnv !== 'test') {
      console.error('[UnhandledError]', err);
    }
    message = 'Something went wrong on our side. Please try again later.';
    details = null;
  }

  const payload = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (details) {
    payload.error.details = details;
  }

  res.status(statusCode).json(payload);
}
