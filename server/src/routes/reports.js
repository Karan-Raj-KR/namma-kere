const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const Report = require('../models/Report');
const Lake = require('../models/Lake');
const validate = require('../middleware/validate');
const { protect, optionalAuth, requireRole } = require('../middleware/auth');
const { writeLimiter } = require('../middleware/rateLimit');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/errors');
const { serializeReport } = require('../services/serializers');

const router = express.Router();

const CATEGORIES = ['sewage', 'froth', 'garbage', 'encroachment', 'fishkill', 'other'];
const SEVERITIES = ['low', 'medium', 'high'];
const ACTIVE = ['open', 'verified', 'in_progress'];

const photoSchema = z
  .string()
  .max(800000, 'Photo is too large')
  .refine(
    (value) =>
      value === '' ||
      /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(value),
    'Photo must be a JPG, PNG or WebP image'
  )
  .optional();

const createSchema = z.object({
  lake: z.string().trim().min(1, 'Choose a lake'),
  category: z.enum(CATEGORIES),
  title: z.string().trim().min(8, 'Add a short, specific title').max(120),
  description: z
    .string()
    .trim()
    .min(20, 'Add at least a couple of lines of detail')
    .max(2000),
  severity: z.enum(SEVERITIES).default('medium'),
  landmark: z.string().trim().max(140).optional().default(''),
  photo: photoSchema,
});

const statusSchema = z.object({
  status: z.enum(['open', 'verified', 'in_progress', 'resolved', 'rejected']),
  note: z.string().trim().max(600).optional().default(''),
});

const ALLOWED_TRANSITIONS = {
  open: ['verified', 'rejected'],
  verified: ['in_progress', 'rejected'],
  in_progress: ['resolved', 'rejected'],
  resolved: [],
  rejected: ['open'],
};

function parsePositiveInt(value, fallback, max = 100) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(1, parsed));
}

function priorityRank(report) {
  return { high: 0, medium: 1, low: 2 }[report.severity] ?? 3;
}

router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const page = parsePositiveInt(req.query.page, 1, 1000);
    const limit = parsePositiveInt(req.query.limit, 12, 50);
    const filter = {};

    if (req.query.lake) {
      const lakeFilter = mongoose.isValidObjectId(req.query.lake)
        ? { _id: req.query.lake }
        : { slug: req.query.lake };
      const lake = await Lake.findOne(lakeFilter).select('_id');
      if (!lake) return res.json({ items: [], total: 0, page, pages: 0 });
      filter.lake = lake._id;
    }

    if (req.query.status) {
      if (req.query.status === 'active') filter.status = { $in: ACTIVE };
      else if (Report.STATUSES.includes(req.query.status)) filter.status = req.query.status;
    }

    if (req.query.category && CATEGORIES.includes(req.query.category)) {
      filter.category = req.query.category;
    }

    if (req.query.severity && SEVERITIES.includes(req.query.severity)) {
      filter.severity = req.query.severity;
    }

    if (req.query.mine === '1' || req.query.mine === 'true') {
      if (!req.user) throw new ApiError(401, 'Please sign in to see your reports.');
      filter.reporter = req.user._id;
    }

    if (req.query.assigned === '1' || req.query.assigned === 'true') {
      if (!req.user || !['official', 'admin'].includes(req.user.role)) {
        throw new ApiError(403, 'Only lake officials can view the assigned queue.');
      }
      filter.assignedTo = req.user.role === 'official' ? req.user._id : { $ne: null };
    }

    const sort = ['new', 'priority', 'top'].includes(req.query.sort)
      ? req.query.sort
      : 'new';

    const total = await Report.countDocuments(filter);
    const baseQuery = Report.find(filter)
      .populate('lake', 'name slug')
      .populate('reporter', 'name role')
      .populate('assignedTo', 'name role')
      .populate('updates.by', 'name role')
      .select('-photo');

    let items;
    let pages;

    if (sort === 'new') {
      const docs = await baseQuery
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
      items = docs.map((report) => serializeReport(report, req.user?._id));
      pages = Math.ceil(total / limit);
    } else {
      // The community lists are small; sort the working set in memory so
      // severity/upvote ordering is always correct across the full set.
      const docs = await baseQuery.limit(300);
      items = docs.map((report) => serializeReport(report, req.user?._id));

      if (sort === 'priority') {
        items.sort((a, b) => {
          const rank = priorityRank(a) - priorityRank(b);
          if (rank !== 0) return rank;
          return new Date(a.createdAt) - new Date(b.createdAt);
        });
      } else {
        items.sort((a, b) => b.upvotes - a.upvotes);
      }

      pages = Math.max(1, Math.ceil(items.length / limit));
      items = items.slice((page - 1) * limit, page * limit);
    }

    res.json({ items, total, page, pages });
  })
);

router.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new ApiError(404, 'Report not found.');
    }

    const report = await Report.findById(req.params.id)
      .populate('lake', 'name slug area ward')
      .populate('reporter', 'name role')
      .populate('assignedTo', 'name role')
      .populate('updates.by', 'name role');

    if (!report) throw new ApiError(404, 'Report not found.');

    res.json({ report: serializeReport(report, req.user?._id, { includePhoto: true }) });
  })
);

router.post(
  '/',
  protect,
  writeLimiter,
  validate(createSchema),
  asyncHandler(async (req, res) => {
    const lake = await Lake.findById(req.body.lake);
    if (!lake) throw new ApiError(400, 'Choose a lake from the list.');

    const report = await Report.create({
      lake: lake._id,
      reporter: req.user._id,
      category: req.body.category,
      title: req.body.title,
      description: req.body.description,
      severity: req.body.severity,
      landmark: req.body.landmark,
      photo: req.body.photo || '',
      assignedTo: lake.official || null,
      status: 'open',
      updates: [
        {
          by: req.user._id,
          status: 'open',
          note: 'Report submitted by a citizen.',
          at: new Date(),
        },
      ],
    });

    await report.populate([
      { path: 'lake', select: 'name slug' },
      { path: 'reporter', select: 'name role' },
      { path: 'assignedTo', select: 'name role' },
      { path: 'updates.by', select: 'name role' },
    ]);

    res.status(201).json({
      report: serializeReport(report, req.user._id, { includePhoto: true }),
      message: 'Report filed. Thank you for looking out for your lake.',
    });
  })
);

router.post(
  '/:id/upvote',
  protect,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const report = await Report.findById(req.params.id);
    if (!report) throw new ApiError(404, 'Report not found.');
    if (report.reporter.toString() === req.user._id.toString()) {
      throw new ApiError(400, 'You cannot confirm your own report.');
    }

    const index = report.upvotes.findIndex(
      (id) => id.toString() === req.user._id.toString()
    );

    if (index >= 0) report.upvotes.splice(index, 1);
    else report.upvotes.push(req.user._id);

    await report.save();

    res.json({
      upvotes: report.upvotes.length,
      hasUpvoted: index < 0,
      message: index < 0 ? 'Thanks for confirming this issue.' : 'Confirmation removed.',
    });
  })
);

router.patch(
  '/:id/status',
  protect,
  requireRole('official', 'admin'),
  writeLimiter,
  validate(statusSchema),
  asyncHandler(async (req, res) => {
    const { status, note } = req.body;

    const report = await Report.findById(req.params.id).populate('lake', 'name slug official');
    if (!report) throw new ApiError(404, 'Report not found.');

    if (req.user.role === 'official') {
      const ownsLake =
        report.lake.official &&
        report.lake.official.toString() === req.user._id.toString();
      const isAssigned =
        report.assignedTo &&
        report.assignedTo.toString() === req.user._id.toString();
      if (!ownsLake && !isAssigned) {
        throw new ApiError(403, 'This lake is not assigned to you.');
      }
      if (!ALLOWED_TRANSITIONS[report.status].includes(status)) {
        throw new ApiError(
          400,
          `A report cannot move from ${report.status.replace('_', ' ')} to ${status.replace('_', ' ')}.`
        );
      }
    }

    if (status === report.status) {
      throw new ApiError(400, 'That is already the current status.');
    }

    if (['resolved', 'rejected'].includes(status) && note.length < 5) {
      throw new ApiError(400, 'Add a short note so citizens know what happened.');
    }

    report.status = status;
    report.updates.push({
      by: req.user._id,
      status,
      note: note || `Status updated to ${status.replace('_', ' ')}.`,
      at: new Date(),
    });

    await report.save();
    await report.populate([
      { path: 'lake', select: 'name slug' },
      { path: 'reporter', select: 'name role' },
      { path: 'assignedTo', select: 'name role' },
      { path: 'updates.by', select: 'name role' },
    ]);

    res.json({
      report: serializeReport(report, req.user._id, { includePhoto: true }),
      message: 'Report status updated.',
    });
  })
);

module.exports = router;
