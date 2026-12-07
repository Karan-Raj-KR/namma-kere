const { scoreReports } = require('../src/services/healthScore');

const now = new Date('2026-12-07T12:00:00.000Z');
const daysAgo = (days) =>
  new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

function report(overrides = {}) {
  return {
    status: 'open',
    severity: 'low',
    createdAt: daysAgo(0),
    updatedAt: daysAgo(0),
    ...overrides,
  };
}

describe('Kere Score', () => {
  test('a lake with no reports is healthy', () => {
    expect(scoreReports([], now)).toEqual(
      expect.objectContaining({ score: 100, status: 'healthy', open: 0, total: 0 })
    );
  });

  test('a fresh high-severity report lowers the score but stays healthy', () => {
    const result = scoreReports([report({ severity: 'high' })], now);
    expect(result.score).toBe(80);
    expect(result.status).toBe('healthy');
  });

  test('older active reports hurt more than fresh ones', () => {
    const fresh = scoreReports([report({ severity: 'high' })], now).score;
    const old = scoreReports(
      [report({ severity: 'high', createdAt: daysAgo(45), updatedAt: daysAgo(45) })],
      now
    ).score;
    expect(old).toBeLessThan(fresh);
    expect(old).toBe(60);
  });

  test('several active reports can push a lake into critical', () => {
    const reports = [
      report({ severity: 'high', createdAt: daysAgo(30) }),
      report({ severity: 'high', createdAt: daysAgo(20) }),
      report({ severity: 'high', createdAt: daysAgo(10) }),
      report({ severity: 'medium', createdAt: daysAgo(5) }),
    ];
    const result = scoreReports(reports, now);
    expect(result.score).toBeLessThan(40);
    expect(result.status).toBe('critical');
  });

  test('recent resolutions add a small recovery credit, capped at 10', () => {
    const base = [report({ severity: 'medium' })];
    const noRecovery = scoreReports(base, now).score;

    const oneResolution = scoreReports(
      [...base, report({ status: 'resolved', severity: 'low', updatedAt: daysAgo(2) })],
      now
    ).score;

    const manyResolutions = scoreReports(
      [
        ...base,
        ...Array.from({ length: 10 }, () =>
          report({ status: 'resolved', severity: 'low', updatedAt: daysAgo(3) })
        ),
      ],
      now
    ).score;

    expect(oneResolution).toBe(noRecovery + 2);
    expect(manyResolutions).toBe(noRecovery + 10);
  });

  test('rejected reports do not count against the score', () => {
    const result = scoreReports(
      [report({ status: 'rejected', severity: 'high' })],
      now
    );
    expect(result.score).toBe(100);
    expect(result.open).toBe(0);
  });
});
