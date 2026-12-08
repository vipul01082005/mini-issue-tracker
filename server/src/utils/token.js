import jwt from 'jsonwebtoken';
import { env, cookieOptions } from '../config/env.js';
export function signToken(userId) {
  return jwt.sign({ id: userId.toString() }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}
export function setTokenCookie(res, token) {
  res.cookie('token', token, cookieOptions);
}
export function clearTokenCookie(res) {
  const { maxAge, ...options } = cookieOptions;
  res.clearCookie('token', options);
}
