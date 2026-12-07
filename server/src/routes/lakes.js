const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const Lake = require('../models/Lake');
const Report = require('../models/Report');
const Event = require('../models/Event');
const User = require('../models/User');
const validate = require('../middleware/validate');
const { protect, requireRole, optionalAuth } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/rateLimit');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/errors');
const { slugify, escapeRegex } = require('../utils/text');
const { healthByLake, emptyHealth } = require('../services/healthScore');
const { serializeLake, serializeReport, serializeEvent } = require('../services/serializers');

const router = express.Router();

const lakeSchema = z.object({
  name: z.string().trim().min(3).max(120),
  area: z.string().trim().min(2).max(120),
  ward: z.string().trim().max(80).optional().default(''),
  description: z.string().trim().min(20).max(1200),
  coords: z
    .object({
      lat: z.coerce.number().min(-90).max(90),
      lng: z.coerce.number().min(-180).max(180),
    })
    .optional(),
  official: z.string().trim().optional().nullable(),
});

function parseLimit(value, fallback = 50) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(100, Math.max(1, parsed));
}

async function uniqueSlug(name) {
  const base = slugify(name);
  let slug = base;
  let counter = 2;
  while (await Lake.exists({ slug })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const limit = parseLimit(req.query.limit);
    const filter = {};

    if (req.query.q) {
      const regex = new RegExp(escapeRegex(req.query.q), 'i');
      filter.$or = [{ name: regex }, { area: regex }, { ward: regex }];
    }

    const [lakes, health] = await Promise.all([
      Lake.find(filter).populate('official', 'name role').limit(limit).sort({ name: 1 }),
      healthByLake(),
    ]);

    let items = lakes.map((lake) =>
      serializeLake(lake, health.get(lake._id.toString()) || emptyHealth())
    );

    if (req.query.status && ['healthy', 'watch', 'critical'].includes(req.query.status)) {
      items = items.filter((lake) => lake.health.status === req.query.status);
    }

    if (req.query.sort === 'critical') {
      items.sort((a, b) => a.health.score - b.health.score);
    }

    res.json({ items, total: items.length });
  })
);

router.get(
  '/:slug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const filter = mongoose.isValidObjectId(slug) ? { _id: slug } : { slug };
    const lake = await Lake.findOne(filter).populate('official', 'name role');

    if (!lake) throw new ApiError(404, 'We could not find that lake.');

    const [reports, events, health] = await Promise.all([
      Report.find({ lake: lake._id })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('lake', 'name slug')
        .populate('reporter', 'name role')
        .populate('assignedTo', 'name role')
        .populate('updates.by', 'name role')
        .select('-photo'),
      Event.find({ lake: lake._id, status: 'active', startsAt: { $gte: new Date() } })
        .sort({ startsAt: 1 })
        .limit(4)
        .populate('lake', 'name slug')
        .populate('createdBy', 'name role')
        .populate('attendees', 'name role'),
      healthByLake(),
    ]);

    const lakeHealth = health.get(lake._id.toString()) || emptyHealth();

    res.json({
      lake: serializeLake(lake, lakeHealth),
      reports: reports.map((report) =>
        serializeReport(report, req.user?._id, { includePhoto: false })
      ),
      events: events.map((event) =>
        serializeEvent(event, req.user?._id, { includeAttendees: false })
      ),
    });
  })
);

router.post(
  '/',
  protect,
  requireRole('admin'),
  writeLimiter,
  validate(lakeSchema),
  asyncHandler(async (req, res) => {
    const data = { ...req.body, slug: await uniqueSlug(req.body.name) };

    if (data.official) {
      const official = await User.findById(data.official);
      if (!official || official.role !== 'official') {
        throw new ApiError(400, 'Choose a valid lake official.');
      }
    } else {
      data.official = null;
    }

    const lake = await Lake.create(data);
    await lake.populate('official', 'name role');
    res.status(201).json({ lake: serializeLake(lake, emptyHealth()), message: 'Lake added.' });
  })
);

router.patch(
  '/:id',
  protect,
  requireRole('admin'),
  writeLimiter,
  validate(lakeSchema.partial()),
  asyncHandler(async (req, res) => {
    const lake = await Lake.findById(req.params.id);
    if (!lake) throw new ApiError(404, 'Lake not found.');

    const allowed = ['name', 'area', 'ward', 'description', 'coords'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) lake[key] = req.body[key];
    }
    await lake.save();
    await lake.populate('official', 'name role');

    const health = await healthByLake();
    res.json({
      lake: serializeLake(lake, health.get(lake._id.toString()) || emptyHealth()),
      message: 'Lake updated.',
    });
  })
);

router.patch(
  '/:id/assign',
  protect,
  requireRole('admin'),
  writeLimiter,
  asyncHandler(async (req, res) => {
    const { official } = req.body;
    const lake = await Lake.findById(req.params.id);
    if (!lake) throw new ApiError(404, 'Lake not found.');

    if (official) {
      const user = await User.findById(official);
      if (!user || user.role !== 'official') {
        throw new ApiError(400, 'Choose a valid lake official.');
      }
      lake.official = user._id;
    } else {
      lake.official = null;
    }

    await lake.save();
    await Report.updateMany(
      { lake: lake._id, status: { $in: Report.ACTIVE_STATUSES } },
      { $set: { assignedTo: lake.official } }
    );

    await lake.populate('official', 'name role');
    const health = await healthByLake();
    res.json({
      lake: serializeLake(lake, health.get(lake._id.toString()) || emptyHealth()),
      message: lake.official ? 'Official assigned and open reports transferred.' : 'Official unassigned.',
    });
  })
);

module.exports = router;
