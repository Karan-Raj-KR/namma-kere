const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const Event = require('../models/Event');
const Lake = require('../models/Lake');
const validate = require('../middleware/validate');
const { protect, optionalAuth, requireRole } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/rateLimit');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/errors');
const { serializeEvent } = require('../services/serializers');

const router = express.Router();

const eventSchema = z.object({
  lake: z.string().trim().min(1, 'Choose a lake'),
  title: z.string().trim().min(6).max(140),
  description: z.string().trim().min(20).max(1200),
  startsAt: z.coerce.date(),
  meetingPoint: z.string().trim().min(3).max(180),
  capacity: z.coerce.number().int().min(1).max(2000),
});

async function loadEvent(id) {
  return Event.findById(id)
    .populate('lake', 'name slug')
    .populate('createdBy', 'name role')
    .populate('attendees', 'name role');
}

router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const filter = {};
    const when = req.query.when || 'upcoming';
    const now = new Date();

    if (when === 'upcoming') filter.startsAt = { $gte: now };
    if (when === 'past') filter.startsAt = { $lt: now };

    if (req.query.lake) {
      const lakeFilter = mongoose.isValidObjectId(req.query.lake)
        ? { _id: req.query.lake }
        : { slug: req.query.lake };
      const lake = await Lake.findOne(lakeFilter).select('_id');
      if (!lake) return res.json({ items: [] });
      filter.lake = lake._id;
    }

    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const events = await Event.find(filter)
      .sort({ startsAt: when === 'past' ? -1 : 1 })
      .limit(limit)
      .populate('lake', 'name slug')
      .populate('createdBy', 'name role')
      .populate('attendees', 'name role');

    res.json({
      items: events.map((event) => serializeEvent(event, req.user?._id)),
    });
  })
);

router.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new ApiError(404, 'Cleanup not found.');
    }
    const event = await loadEvent(req.params.id);
    if (!event) throw new ApiError(404, 'Cleanup not found.');

    const canSeeAttendees =
      req.user &&
      (req.user.role === 'admin' ||
        event.createdBy?._id?.toString() === req.user._id.toString());

    res.json({
      event: serializeEvent(event, req.user?._id, {
        includeAttendees: Boolean(canSeeAttendees),
      }),
    });
  })
);

router.post(
  '/',
  protect,
  requireRole('official', 'admin'),
  writeLimiter,
  validate(eventSchema),
  asyncHandler(async (req, res) => {
    const lake = await Lake.findById(req.body.lake);
    if (!lake) throw new ApiError(400, 'Choose a lake from the list.');

    if (
      req.user.role === 'official' &&
      (!lake.official || lake.official.toString() !== req.user._id.toString())
    ) {
      throw new ApiError(403, 'You can only host cleanups for your assigned lakes.');
    }

    if (req.body.startsAt.getTime() < Date.now()) {
      throw new ApiError(400, 'Pick a date in the future.');
    }

    const event = await Event.create({
      ...req.body,
      createdBy: req.user._id,
      attendees: [],
    });

    const populated = await loadEvent(event._id);
    res.status(201).json({
      event: serializeEvent(populated, req.user._id, { includeAttendees: true }),
      message: 'Cleanup published. Neighbours can now RSVP.',
    });
  })
);

router.post(
  '/:id/rsvp',
  protect,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.id);
    if (!event) throw new ApiError(404, 'Cleanup not found.');
    if (event.status !== 'active') throw new ApiError(400, 'This cleanup has been cancelled.');
    if (event.startsAt.getTime() < Date.now()) {
      throw new ApiError(400, 'This cleanup has already happened.');
    }

    const index = event.attendees.findIndex(
      (id) => id.toString() === req.user._id.toString()
    );

    if (index >= 0) {
      event.attendees.splice(index, 1);
    } else {
      if (event.attendees.length >= event.capacity) {
        throw new ApiError(400, 'This cleanup is full. Please check another one.');
      }
      event.attendees.push(req.user._id);
    }

    await event.save();
    const populated = await loadEvent(event._id);

    res.json({
      event: serializeEvent(populated, req.user._id, { includeAttendees: false }),
      message: index >= 0 ? 'Your spot has been released.' : 'You are on the list. See you there!',
    });
  })
);

router.patch(
  '/:id/cancel',
  protect,
  requireRole('official', 'admin'),
  writeLimiter,
  asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.id);
    if (!event) throw new ApiError(404, 'Cleanup not found.');

    const isCreator = event.createdBy.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isCreator) {
      throw new ApiError(403, 'Only the organiser can cancel this cleanup.');
    }

    event.status = 'cancelled';
    await event.save();
    const populated = await loadEvent(event._id);

    res.json({
      event: serializeEvent(populated, req.user._id),
      message: 'Cleanup cancelled. Attendees can still see the record.',
    });
  })
);

module.exports = router;
