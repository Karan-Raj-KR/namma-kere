const express = require('express');
const mongoose = require('mongoose');
const Report = require('../models/Report');
const Lake = require('../models/Lake');
const User = require('../models/User');
const Event = require('../models/Event');
const { protect, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { healthByLake, emptyHealth } = require('../services/healthScore');
const { serializeReport } = require('../services/serializers');

const router = express.Router();
const DAY = 24 * 60 * 60 * 1000;

router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const [
      lakeCount,
      reportCount,
      resolvedCount,
      activeCount,
      citizenCount,
      officialCount,
      avgRow,
    ] = await Promise.all([
      Lake.countDocuments(),
      Report.countDocuments(),
      Report.countDocuments({ status: 'resolved' }),
      Report.countDocuments({ status: { $in: Report.ACTIVE_STATUSES } }),
      User.countDocuments({ role: 'citizen' }),
      User.countDocuments({ role: 'official' }),
      Report.aggregate([
        { $match: { status: 'resolved' } },
        {
          $project: {
            days: {
              $divide: [{ $subtract: ['$updatedAt', '$createdAt'] }, DAY],
            },
          },
        },
        { $group: { _id: null, avg: { $avg: '$days' } } },
      ]),
    ]);

    res.json({
      totals: {
        lakes: lakeCount,
        reports: reportCount,
        resolved: resolvedCount,
        active: activeCount,
        citizens: citizenCount,
        officials: officialCount,
      },
      resolutionRate: reportCount ? Math.round((resolvedCount / reportCount) * 100) : 0,
      avgResolutionDays: avgRow[0]?.avg
        ? Math.round(avgRow[0].avg * 10) / 10
        : 0,
    });
  })
);

router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    const [reportAgg, eventsAttending, assignedLakes] = await Promise.all([
      Report.aggregate([
        { $match: { reporter: req.user._id } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            resolved: {
              $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] },
            },
            active: {
              $sum: {
                $cond: [{ $in: ['$status', Report.ACTIVE_STATUSES] }, 1, 0],
              },
            },
            upvotesReceived: { $sum: { $size: '$upvotes' } },
          },
        },
      ]),
      Event.countDocuments({
        attendees: req.user._id,
        startsAt: { $gte: new Date() },
        status: 'active',
      }),
      req.user.role === 'official'
        ? Lake.countDocuments({ official: req.user._id })
        : Promise.resolve(0),
    ]);

    const reports = reportAgg[0] || {
      total: 0,
      resolved: 0,
      active: 0,
      upvotesReceived: 0,
    };

    res.json({
      reports,
      eventsAttending,
      assignedLakes,
    });
  })
);

router.get(
  '/admin',
  protect,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const since = new Date(Date.now() - 13 * DAY);
    const trimmedSince = new Date(since);
    trimmedSince.setUTCHours(0, 0, 0, 0);

    const [
      lakeCount,
      citizenCount,
      officialCount,
      adminCount,
      reportCount,
      resolvedCount,
      activeCount,
      categories,
      statuses,
      trendRows,
      avgRow,
      lakes,
      reportCounts,
      officials,
      openByOfficial,
      recent,
    ] = await Promise.all([
      Lake.countDocuments(),
      User.countDocuments({ role: 'citizen' }),
      User.countDocuments({ role: 'official' }),
      User.countDocuments({ role: 'admin' }),
      Report.countDocuments(),
      Report.countDocuments({ status: 'resolved' }),
      Report.countDocuments({ status: { $in: Report.ACTIVE_STATUSES } }),
      Report.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Report.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Report.aggregate([
        { $match: { createdAt: { $gte: trimmedSince } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
      Report.aggregate([
        { $match: { status: 'resolved' } },
        {
          $project: {
            days: { $divide: [{ $subtract: ['$updatedAt', '$createdAt'] }, DAY] },
          },
        },
        { $group: { _id: null, avg: { $avg: '$days' } } },
      ]),
      Lake.find().populate('official', 'name email').sort({ name: 1 }).lean(),
      Report.aggregate([
        { $group: { _id: { lake: '$lake', status: '$status' }, count: { $sum: 1 } } },
      ]),
      User.find({ role: 'official' }).select('name email ward').lean(),
      Report.aggregate([
        {
          $match: {
            status: { $in: Report.ACTIVE_STATUSES },
            assignedTo: { $ne: null },
          },
        },
        { $group: { _id: '$assignedTo', open: { $sum: 1 } } },
      ]),
      Report.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('lake', 'name slug')
        .populate('reporter', 'name role')
        .populate('assignedTo', 'name role')
        .populate('updates.by', 'name role')
        .select('-photo'),
    ]);

    const trendMap = new Map(trendRows.map((row) => [row._id, row.count]));
    const trend = [];
    for (let i = 13; i >= 0; i -= 1) {
      const date = new Date(Date.now() - i * DAY).toISOString().slice(0, 10);
      trend.push({ date, count: trendMap.get(date) || 0 });
    }

    const countMap = new Map();
    for (const row of reportCounts) {
      const key = `${row._id.lake.toString()}:${row._id.status}`;
      countMap.set(key, row.count);
    }

    const health = await healthByLake();
    const lakeRows = lakes
      .map((lake) => {
        const lakeHealth = health.get(lake._id.toString()) || emptyHealth();
        const open =
          (countMap.get(`${lake._id}:open`) || 0) +
          (countMap.get(`${lake._id}:verified`) || 0) +
          (countMap.get(`${lake._id}:in_progress`) || 0);
        const resolved = countMap.get(`${lake._id}:resolved`) || 0;

        return {
          id: lake._id.toString(),
          name: lake.name,
          slug: lake.slug,
          area: lake.area,
          ward: lake.ward,
          official: lake.official
            ? {
                id: lake.official._id.toString(),
                name: lake.official.name,
                email: lake.official.email,
              }
            : null,
          health: {
            score: lakeHealth.score,
            status: lakeHealth.status,
          },
          open,
          resolved,
          total: open + resolved + (countMap.get(`${lake._id}:rejected`) || 0),
        };
      })
      .sort((a, b) => a.health.score - b.health.score);

    const assignedByOfficial = new Map();
    for (const lake of lakes) {
      if (!lake.official) continue;
      const id = lake.official._id.toString();
      assignedByOfficial.set(id, (assignedByOfficial.get(id) || 0) + 1);
    }
    const openMap = new Map(openByOfficial.map((row) => [row._id.toString(), row.open]));

    const officialRows = officials.map((official) => ({
      id: official._id.toString(),
      name: official.name,
      email: official.email,
      ward: official.ward,
      assignedLakes: assignedByOfficial.get(official._id.toString()) || 0,
      openReports: openMap.get(official._id.toString()) || 0,
    }));

    res.json({
      totals: {
        lakes: lakeCount,
        reports: reportCount,
        resolved: resolvedCount,
        active: activeCount,
        citizens: citizenCount,
        officials: officialCount,
        admins: adminCount,
      },
      resolutionRate: reportCount ? Math.round((resolvedCount / reportCount) * 100) : 0,
      avgResolutionDays: avgRow[0]?.avg
        ? Math.round(avgRow[0].avg * 10) / 10
        : 0,
      categories,
      statuses,
      trend,
      lakes: lakeRows,
      officials: officialRows,
      recentReports: recent.map((report) => serializeReport(report, req.user._id)),
    });
  })
);

module.exports = router;
