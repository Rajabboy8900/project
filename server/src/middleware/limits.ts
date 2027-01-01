import rateLimit from 'express-rate-limit';

const limiter = (limit: number, minutes: number, skipSuccessfulRequests = false) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit,
    skipSuccessfulRequests,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' },
  });

// Visitors can share one address behind the Vercel proxy, so the public limits are generous.
export const loginLimiter = limiter(10, 15, true);
export const contactLimiter = limiter(20, 60);
export const analyticsLimiter = limiter(300, 15);
