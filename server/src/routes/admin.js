const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const User = require('../models/User');
const Lake = require('../models/Lake');
const Report = require('../models/Report');
const validate = require('../middleware/validate');
const { protect, requireRole } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/rateLimit');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/errors');
const { escapeRegex } = require('../utils/text');

const router = express.Router();

const roleSchema = z.object({
  role: z.enum(['citizen', 'official', 'admin']),
});

router.use(protect, requireRole('admin'));

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const filter = {};

    if (req.query.role && ['citizen', 'official', 'admin'].includes(req.query.role)) {
      filter.role = req.query.role;
    }

    if (req.query.q) {
      const regex = new RegExp(escapeRegex(req.query.q), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { ward: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({
      items: users.map((user) => user.toSafeJSON()),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  })
);

router.patch(
  '/users/:id/role',
  writeLimiter,
  validate(roleSchema),
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new ApiError(404, 'User not found.');
    }

    const user = await User.findById(req.params.id);
    if (!user) throw new ApiError(404, 'User not found.');

    if (user._id.toString() === req.user._id.toString()) {
      throw new ApiError(400, 'You cannot change your own role.');
    }

    if (user.role === 'admin' && req.body.role !== 'admin') {
      const admins = await User.countDocuments({ role: 'admin' });
      if (admins <= 1) {
        throw new ApiError(400, 'Keep at least one admin account active.');
      }
    }

    const previousRole = user.role;
    user.role = req.body.role;
    await user.save();

    if (previousRole === 'official' && user.role !== 'official') {
      await Lake.updateMany({ official: user._id }, { $set: { official: null } });
      await Report.updateMany(
        { assignedTo: user._id, status: { $in: Report.ACTIVE_STATUSES } },
        { $set: { assignedTo: null } }
      );
    }

    res.json({
      user: user.toSafeJSON(),
      message:
        previousRole === user.role
          ? 'Role unchanged.'
          : `${user.name} is now ${user.role === 'official' ? 'a lake official' : `an ${user.role}`}.`,
    });
  })
);

module.exports = router;
