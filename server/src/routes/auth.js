const express = require('express');
const { z } = require('zod');
const User = require('../models/User');
const validate = require('../middleware/validate');
const {
  protect,
  optionalAuth,
  signToken,
  setAuthCookie,
  clearAuthCookie,
} = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/errors');

const router = express.Router();

const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Tell us your name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: passwordSchema,
  ward: z.string().trim().max(80).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password').max(72),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  ward: z.string().trim().max(80).optional(),
});

router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, ward } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists. Try signing in.');
    }

    const user = await User.create({ name, email, password, ward, role: 'citizen' });
    const token = signToken(user);
    setAuthCookie(res, token);

    res.status(201).json({
      user: user.toSafeJSON(),
      message: `Welcome to Namma Kere, ${user.name.split(' ')[0]}.`,
    });
  })
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Email or password is incorrect.');
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    res.json({
      user: user.toSafeJSON(),
      message: `Welcome back, ${user.name.split(' ')[0]}.`,
    });
  })
);

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Signed out.' });
});

router.get(
  '/me',
  optionalAuth,
  asyncHandler(async (req, res) => {
    // A session probe is not an error: anonymous visitors simply get user: null.
    res.json({ user: req.user ? req.user.toSafeJSON() : null });
  })
);

router.patch(
  '/me',
  protect,
  validate(profileSchema),
  asyncHandler(async (req, res) => {
    if (req.body.name !== undefined) req.user.name = req.body.name;
    if (req.body.ward !== undefined) req.user.ward = req.body.ward;
    await req.user.save();
    res.json({ user: req.user.toSafeJSON(), message: 'Profile updated.' });
  })
);

module.exports = router;
