const rateLimit = require('express-rate-limit');

const skipInTests = () => process.env.NODE_ENV === 'test';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    error: {
      message: 'Too many attempts. Please wait a few minutes and try again.',
      code: 429,
    },
  },
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    error: {
      message: 'You are moving a little too fast. Please take a breath and retry.',
      code: 429,
    },
  },
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 800,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    error: {
      message: 'Too many requests. Please try again shortly.',
      code: 429,
    },
  },
});

module.exports = { authLimiter, writeLimiter, apiLimiter };
