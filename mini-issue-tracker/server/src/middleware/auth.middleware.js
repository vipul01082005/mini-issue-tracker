import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new ApiError(401, 'Not authenticated');
  let decoded;
  try { decoded = jwt.verify(token, env.JWT_SECRET); }
  catch { throw new ApiError(401, 'Not authenticated'); }
  const user = await User.findById(decoded.id).select('_id name email');
  if (!user) throw new ApiError(401, 'Not authenticated');
  req.user = user;
  next();
});
