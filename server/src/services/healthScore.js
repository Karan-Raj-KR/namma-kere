const Report = require('../models/Report');

const WEIGHTS = { low: 5, medium: 11, high: 20 };
const ACTIVE = ['open', 'verified', 'in_progress'];
const DAY = 24 * 60 * 60 * 1000;

/**
 * Kere Score
 * Base 100, minus severity-weighted points for every active report (older
 * issues hurt more), plus a small recovery credit for recent resolutions.
 */
function scoreReports(reports, now = new Date()) {
  let penalty = 0;
  let activeCount = 0;
  let resolvedCount = 0;
  let recentResolved = 0;
  let lastReportAt = null;

  for (const report of reports) {
    const createdAt = new Date(report.createdAt);
    const updatedAt = new Date(report.updatedAt || report.createdAt);

    if (!lastReportAt || createdAt > lastReportAt) lastReportAt = createdAt;

    if (ACTIVE.includes(report.status)) {
      activeCount += 1;
      const ageDays = Math.max(0, (now - createdAt) / DAY);
      const ageFactor = 1 + Math.min(ageDays, 45) / 45;
      penalty += (WEIGHTS[report.severity] || WEIGHTS.low) * ageFactor;
    }

    if (report.status === 'resolved') {
      resolvedCount += 1;
      if (now - updatedAt <= 30 * DAY) recentResolved += 1;
    }
  }

  const recovery = Math.min(10, recentResolved * 2);
  const score = Math.max(0, Math.min(100, Math.round(100 - penalty + recovery)));
  const status = score >= 70 ? 'healthy' : score >= 40 ? 'watch' : 'critical';

  return {
    score,
    status,
    open: activeCount,
    resolved: resolvedCount,
    recentResolved,
    total: reports.length,
    lastReportAt,
  };
}

async function healthByLake() {
  const reports = await Report.find({})
    .select('lake status severity createdAt updatedAt')
    .lean();

  const grouped = new Map();
  for (const report of reports) {
    const key = report.lake.toString();
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(report);
  }

  const result = new Map();
  for (const [lakeId, lakeReports] of grouped) {
    result.set(lakeId, scoreReports(lakeReports));
  }
  return result;
}

function emptyHealth() {
  return {
    score: 100,
    status: 'healthy',
    open: 0,
    resolved: 0,
    recentResolved: 0,
    total: 0,
    lastReportAt: null,
  };
}

module.exports = { scoreReports, healthByLake, emptyHealth, WEIGHTS, ACTIVE };
