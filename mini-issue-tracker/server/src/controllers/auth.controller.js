import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken, setTokenCookie, clearTokenCookie } from '../utils/token.js';

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email });
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email: email.toLowerCase() })) throw new ApiError(409, 'Email already registered');
  const user = await User.create({ name, email, password });
  setTokenCookie(res, signToken(user._id));
  res.status(201).json({ success: true, data: { user: publicUser(user) } });
});
export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) throw new ApiError(401, 'Invalid email or password');
  setTokenCookie(res, signToken(user._id));
  res.json({ success: true, data: { user: publicUser(user) } });
});
export const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  res.json({ success: true, data: { message: 'Logged out' } });
});
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: publicUser(req.user) } });
});
