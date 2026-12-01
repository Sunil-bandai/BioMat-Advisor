import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';

export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'UNAUTHENTICATED', 'Login required'));
  }

  let payload;
  try {
    // Pinning the algorithm stops "alg: none" forged tokens
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return next(new HttpError(401, 'UNAUTHENTICATED', 'Invalid or expired token'));
  }

  // Always re-check the database: a blocked user or changed role takes effect immediately
  const user = await User.findById(payload.sub);
  if (!user || user.status !== 'active') {
    return next(new HttpError(401, 'UNAUTHENTICATED', 'Account not available'));
  }

  req.user = user;
  next();
}

export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new HttpError(403, 'FORBIDDEN', 'You do not have permission to do this'));
    }
    next();
  };
