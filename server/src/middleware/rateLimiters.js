import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const TEST_MODE = env.NODE_ENV === 'test';
if (TEST_MODE) {
  console.warn('WARNING: NODE_ENV=test, so all rate limiters are OFF. Never run a deployed server like this.');
}

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => TEST_MODE, // the only way to switch limiters off
    handler: (req, res) =>
      res.status(429).json({ success: false, error: { code: 'RATE_LIMITED', message } }),
  });

export const apiLimiter = make(15 * 60 * 1000, 300, 'Too many requests. Please try again later.');
export const loginLimiter = make(15 * 60 * 1000, 10, 'Too many login attempts. Try again in 15 minutes.');
export const registerLimiter = make(60 * 60 * 1000, 20, 'Too many sign-ups from this address. Try again later.');
export const selectionLimiter = make(15 * 60 * 1000, 30, 'Too many selection requests. Please wait a few minutes.');
export const productLimiter = make(15 * 60 * 1000, 60, 'Too many product changes. Please wait a few minutes.');
