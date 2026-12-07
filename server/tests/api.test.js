process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'namma-kere-test-secret';
process.env.AUTO_SEED = 'false';

const request = require('supertest');
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const { seedDatabase } = require('../src/services/seed');

const CSRF = { 'X-Requested-With': 'NammaKere' };

let citizenAgent;
let officialAgent;
let adminAgent;

async function login(agent, email, password) {
  return agent
    .post('/api/auth/login')
    .set(CSRF)
    .send({ email, password });
}

beforeAll(async () => {
  await connectDB();
  await seedDatabase({ force: true });

  citizenAgent = request.agent(app);
  officialAgent = request.agent(app);
  adminAgent = request.agent(app);

  const [citizen, official, admin] = await Promise.all([
    login(citizenAgent, 'citizen@nammakere.in', 'Citizen@123'),
    login(officialAgent, 'official@nammakere.in', 'Official@123'),
    login(adminAgent, 'admin@nammakere.in', 'Admin@123'),
  ]);

  if (citizen.status !== 200 || official.status !== 200 || admin.status !== 200) {
    throw new Error('Demo accounts could not log in during test setup');
  }
});

afterAll(async () => {
  await disconnectDB();
});

describe('Public discovery', () => {
  test('health endpoint reports a connected database', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  test('lake directory returns computed Kere Scores', async () => {
    const res = await request(app).get('/api/lakes');
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(10);
    expect(res.body.items[0].health).toEqual(
      expect.objectContaining({
        score: expect.any(Number),
        status: expect.stringMatching(/healthy|watch|critical/),
      })
    );
  });

  test('lake detail includes reports, cleanups and an official', async () => {
    const res = await request(app).get('/api/lakes/bellandur-lake');
    expect(res.status).toBe(200);
    expect(res.body.lake.name).toBe('Bellandur Lake');
    expect(res.body.lake.official.name).toBe('Anita Gowda');
    expect(res.body.reports.length).toBeGreaterThan(0);
    expect(res.body.events.length).toBeGreaterThan(0);
  });

  test('overview stats are public and use real counts', async () => {
    const res = await request(app).get('/api/stats/overview');
    expect(res.status).toBe(200);
    expect(res.body.totals.lakes).toBe(10);
    expect(res.body.totals.reports).toBeGreaterThanOrEqual(28);
    expect(res.body.resolutionRate).toBeGreaterThan(0);
  });
});

describe('Authentication', () => {
  test('registration rejects a weak password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set(CSRF)
      .send({ name: 'Test Person', email: 'weak@example.in', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });

  test('registration creates a citizen and sets a session cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set(CSRF)
      .send({
        name: 'Test Voter',
        email: 'test-voter@example.in',
        password: 'Voter@1234',
      });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('citizen');
    expect(res.headers['set-cookie'].join(';')).toContain('nk_token=');
  });

  test('duplicate email returns a conflict', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set(CSRF)
      .send({
        name: 'Priya Again',
        email: 'citizen@nammakere.in',
        password: 'Citizen@123',
      });
    expect(res.status).toBe(409);
  });

  test('wrong password returns 401 without revealing which field failed', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set(CSRF)
      .send({ email: 'citizen@nammakere.in', password: 'wrong-password' });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toMatch(/incorrect/i);
  });

  test('session endpoint returns the signed-in citizen', async () => {
    const res = await citizenAgent.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('citizen@nammakere.in');
    expect(res.body.user).not.toHaveProperty('password');
  });

  test('session endpoint returns an empty session for anonymous requests', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.user).toBeNull();
  });

  test('writes without the verification header are rejected', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'citizen@nammakere.in', password: 'Citizen@123' });
    expect(res.status).toBe(403);
  });
});

describe('Report flow and RBAC', () => {
  let lakeId;
  let reportId;
  let voterAgent;
  let voterId;

  beforeAll(async () => {
    const lakes = await request(app).get('/api/lakes');
    lakeId = lakes.body.items.find((lake) => lake.slug === 'bellandur-lake').id;

    voterAgent = request.agent(app);
    const voter = await request(app)
      .post('/api/auth/register')
      .set(CSRF)
      .send({
        name: 'Neighbour Test',
        email: 'neighbour@example.in',
        password: 'Neighbour@123',
      });
    voterId = voter.body.user.id;
    await login(voterAgent, 'neighbour@example.in', 'Neighbour@123');
  });

  test('report list can filter by lake and omit heavy photos', async () => {
    const res = await request(app).get('/api/reports?lake=bellandur-lake&status=active');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(res.body.items[0]).not.toHaveProperty('photo');
    expect(res.body.items[0]).toEqual(
      expect.objectContaining({ id: expect.any(String), upvotes: expect.any(Number) })
    );
  });

  test('report validation rejects thin descriptions', async () => {
    const res = await citizenAgent
      .post('/api/reports')
      .set(CSRF)
      .send({
        lake: lakeId,
        category: 'garbage',
        title: 'Short description test',
        description: 'too short',
        severity: 'medium',
      });
    expect(res.status).toBe(400);
  });

  test('a citizen can file a report with a full audit trail', async () => {
    const res = await citizenAgent
      .post('/api/reports')
      .set(CSRF)
      .send({
        lake: lakeId,
        category: 'garbage',
        severity: 'high',
        title: 'Test report from the API suite',
        description:
          'This is a long enough description to pass validation and represent a real lake issue for the test suite.',
        landmark: 'Test landmark near the north gate',
      });

    expect(res.status).toBe(201);
    expect(res.body.report.status).toBe('open');
    expect(res.body.report.updates).toHaveLength(1);
    expect(res.body.report.updates[0].by.name).toBe('Priya Rao');
    reportId = res.body.report.id;
  });

  test('report detail includes the photo field and timeline', async () => {
    const res = await request(app).get(`/api/reports/${reportId}`);
    expect(res.status).toBe(200);
    expect(res.body.report).toHaveProperty('photo');
    expect(res.body.report.updates.length).toBe(1);
  });

  test('citizens cannot change a report status', async () => {
    const res = await citizenAgent
      .patch(`/api/reports/${reportId}/status`)
      .set(CSRF)
      .send({ status: 'verified', note: 'Trying to bypass the API' });
    expect(res.status).toBe(403);
  });

  test('citizens cannot confirm their own report', async () => {
    const res = await citizenAgent
      .post(`/api/reports/${reportId}/upvote`)
      .set(CSRF);
    expect(res.status).toBe(400);
  });

  test('a neighbour can confirm the report once', async () => {
    const res = await voterAgent
      .post(`/api/reports/${reportId}/upvote`)
      .set(CSRF);
    expect(res.status).toBe(200);
    expect(res.body.upvotes).toBe(1);
    expect(res.body.hasUpvoted).toBe(true);

    const detail = await voterAgent.get(`/api/reports/${reportId}`);
    expect(detail.body.report.hasUpvoted).toBe(true);
  });

  test('official queue only contains that official\'s reports', async () => {
    const res = await officialAgent.get('/api/reports?assigned=1&status=active&sort=priority');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    for (const item of res.body.items) {
      expect(item.assignedTo.name).toBe('Anita Gowda');
    }
  });

  test('official can verify, start and resolve a report in order', async () => {
    let res = await officialAgent
      .patch(`/api/reports/${reportId}/status`)
      .set(CSRF)
      .send({ status: 'verified', note: 'Verified on site by the lake official.' });
    expect(res.status).toBe(200);
    expect(res.body.report.status).toBe('verified');

    res = await officialAgent
      .patch(`/api/reports/${reportId}/status`)
      .set(CSRF)
      .send({ status: 'resolved', note: 'Trying to skip the work.' });
    expect(res.status).toBe(400);

    res = await officialAgent
      .patch(`/api/reports/${reportId}/status`)
      .set(CSRF)
      .send({ status: 'in_progress', note: 'Cleanup crew scheduled for tomorrow.' });
    expect(res.status).toBe(200);

    res = await officialAgent
      .patch(`/api/reports/${reportId}/status`)
      .set(CSRF)
      .send({ status: 'resolved' });
    expect(res.status).toBe(400);

    res = await officialAgent
      .patch(`/api/reports/${reportId}/status`)
      .set(CSRF)
      .send({ status: 'resolved', note: 'Waste cleared and the spot inspected.' });
    expect(res.status).toBe(200);
    expect(res.body.report.status).toBe('resolved');
    expect(res.body.report.updates.length).toBe(4);
  });

  test('an official cannot touch a lake they do not own', async () => {
    const list = await request(app).get('/api/reports?lake=halasuru-lake&status=active');
    const otherReport = list.body.items[0];

    const res = await officialAgent
      .patch(`/api/reports/${otherReport.id}/status`)
      .set(CSRF)
      .send({ status: 'verified', note: 'Not my lake.' });
    expect(res.status).toBe(403);
  });

  test('admin analytics and user management are admin-only', async () => {
    const adminStats = await adminAgent.get('/api/stats/admin');
    expect(adminStats.status).toBe(200);
    expect(adminStats.body.totals.lakes).toBe(10);
    expect(adminStats.body.trend).toHaveLength(14);

    const denied = await citizenAgent.get('/api/stats/admin');
    expect(denied.status).toBe(403);

    const users = await adminAgent.get('/api/admin/users?role=official');
    expect(users.status).toBe(200);
    expect(users.body.items).toHaveLength(2);

    const self = await adminAgent.get('/api/auth/me');
    const demoteSelf = await adminAgent
      .patch(`/api/admin/users/${self.body.user.id}/role`)
      .set(CSRF)
      .send({ role: 'citizen' });
    expect(demoteSelf.status).toBe(400);
  });

  test('admin can promote a citizen to official', async () => {
    const res = await adminAgent
      .patch(`/api/admin/users/${voterId}/role`)
      .set(CSRF)
      .send({ role: 'official' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('official');
  });
});

describe('Cleanup events', () => {
  test('upcoming cleanups are listed', async () => {
    const res = await request(app).get('/api/events?when=upcoming');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThanOrEqual(4);
  });

  test('a citizen can RSVP and release a spot', async () => {
    const events = await citizenAgent.get('/api/events?when=upcoming');
    const target = events.body.items.find((event) => !event.isAttending);
    expect(target).toBeDefined();

    const join = await citizenAgent.post(`/api/events/${target.id}/rsvp`).set(CSRF);
    expect(join.status).toBe(200);
    expect(join.body.event.isAttending).toBe(true);
    expect(join.body.event.attending).toBeGreaterThan(0);

    const leave = await citizenAgent.post(`/api/events/${target.id}/rsvp`).set(CSRF);
    expect(leave.status).toBe(200);
    expect(leave.body.event.isAttending).toBe(false);
  });

  test('official can create a cleanup only for an assigned lake', async () => {
    const lakes = await request(app).get('/api/lakes');
    const ownLake = lakes.body.items.find((lake) => lake.slug === 'bellandur-lake');
    const otherLake = lakes.body.items.find((lake) => lake.slug === 'halasuru-lake');

    const payload = {
      lake: ownLake.id,
      title: 'Test cleanup from the API suite',
      description:
        'A test cleanup event created during the automated API test run to verify RBAC and validation.',
      startsAt: new Date(Date.now() + 5 * 86400000).toISOString(),
      meetingPoint: 'Test meeting point at the main gate',
      capacity: 25,
    };

    const created = await officialAgent.post('/api/events').set(CSRF).send(payload);
    expect(created.status).toBe(201);
    expect(created.body.event.capacity).toBe(25);

    const denied = await officialAgent
      .post('/api/events')
      .set(CSRF)
      .send({ ...payload, lake: otherLake.id });
    expect(denied.status).toBe(403);
  });
});
