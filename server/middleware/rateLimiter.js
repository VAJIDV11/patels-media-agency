import rateLimit from 'express-rate-limit';

const isDev = () => process.env.NODE_ENV !== 'production';

/**
 * General API rate limiter: 500 requests per 15 minutes per IP in production.
 * Skipped in local development so testing is never blocked.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  skip: isDev,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});

/**
 * Auth rate limiter: 25 attempts per 15 minutes per IP in production.
 * Skipped in local development so testing is never blocked.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  skip: isDev,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again after 15 minutes.',
  },
});
