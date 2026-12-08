import { ApiError } from '../utils/ApiError.js';
export function errorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Malformed JSON body' });
  }
  if (err?.code === 11000) return res.status(409).json({ success: false, message: 'Email already registered' });
  const status = err instanceof ApiError ? err.statusCode : 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status >= 500 ? 'Internal server error' : err.message,
    ...(err.errors ? { errors: err.errors } : {})
  });
}
