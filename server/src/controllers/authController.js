import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME, getAuthCookieOptions, signAccessToken } from '../utils/jwt.js';
import * as authService from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);
  const token = signAccessToken(user._id);

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user },
  });
});

export const login = asyncHandler(async (req, res) => {
  const user = await authService.loginUser(req.body);
  const token = signAccessToken(user._id);

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { user },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    ...getAuthCookieOptions(),
    maxAge: undefined,
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getCurrentSession = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});
