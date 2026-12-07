# Namma Kere · ನಮ್ಮ ಕೆರೆ

**Our lakes. Our job.**

Namma Kere is a citizen-powered lake health platform for Bengaluru. Citizens report
sewage, froth, garbage, encroachment and fish kills. Lake officials verify the issue,
start work and close it with a public note. Admins assign lakes, manage roles and watch
citywide trends. Every report keeps a permanent, public timeline — not a ticket that
disappears.

Built as a MERN stack CIA3 project.

![Namma Kere home page](docs/screenshots/home.jpg)

## Demo

[![Watch the 92-second captioned walkthrough](docs/demo/demo-poster.jpg)](docs/demo/namma-kere-demo.mp4)

A **92-second captioned walkthrough** is included in the repository:
[docs/demo/namma-kere-demo.mp4](docs/demo/namma-kere-demo.mp4). It covers the citizen
report flow, the official status timeline, the admin view and the design. The script for
a longer narrated version is in [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md).

---

## The problem

Bengaluru's lakes sit inside dense neighbourhoods, stormwater drains and expanding
wards. When sewage enters a lake, froth builds up, garbage is dumped on the bund or
fish die, the complaint usually travels through phone calls, WhatsApp groups and
social media. The next neighbour cannot see what was reported, what the ward did, or
whether anything changed.

That gap is the project's focus: **the missing public memory between a citizen's
report and an official's action.**

## The solution

One shared record for every lake in the city:

- A citizen files a report in under a minute with a category, severity, landmark,
  optional compressed photo and a description.
- Neighbours confirm the same issue instead of filing duplicates.
- The assigned lake official verifies it, starts work and resolves it — each step
  requires a public note.
- The Kere Score recalculates from active reports, their severity and age, with a
  small recovery credit for recent resolutions.
- Officials publish cleanups; citizens RSVP; attendance stays visible on the lake page.
- Admins assign officials, promote or demote users and see citywide analytics.

## Screens

| Lake directory | Lake detail with Kere Score |
| --- | --- |
| ![Lake directory](docs/screenshots/lakes.jpg) | ![Lake detail](docs/screenshots/lake-detail.jpg) |

| Cleanup drives | Report timeline |
| --- | --- |
| ![Cleanups](docs/screenshots/events.jpg) | ![Report detail](docs/screenshots/report-detail.jpg) |

| Official dashboard | Admin console |
| --- | --- |
| ![Official dashboard](docs/screenshots/official-dashboard.jpg) | ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) |

<p align="center">
  <img src="docs/screenshots/mobile-home.jpg" alt="Namma Kere on a phone" width="320" />
</p>

## Roles and permissions

| Capability | Citizen | Lake official | Admin |
| --- | :---: | :---: | :---: |
| Browse lakes, scores, reports and cleanups | ✅ | ✅ | ✅ |
| Register and sign in | ✅ | ✅ | ✅ |
| File a report, confirm a neighbour's report | ✅ | ✅ | ✅ |
| RSVP to a cleanup | ✅ | ✅ | ✅ |
| Verify, start, resolve or reject reports | — | ✅ own lakes | ✅ all lakes |
| Publish cleanups | — | ✅ own lakes | ✅ all lakes |
| Assign officials to lakes | — | — | ✅ |
| Change user roles, reopen reports | — | — | ✅ |
| Citywide analytics and user directory | — | — | ✅ |

Server-side guards enforce every rule. Hiding a button is never the only protection.

## Tech stack

| Layer | Choice |
| --- | --- |
| Front end | React 18, React Router 6, Vite 6, hand-written CSS design system |
| Back end | Node.js, Express 4, Mongoose 8 |
| Database | MongoDB (Atlas in production, in-memory MongoDB locally) |
| Auth | JWT in an `httpOnly` cookie, bcrypt password hashing, role + ownership guards |
| Validation | Zod schemas on every write route |
| Security | Helmet + CSP, CORS allow-list, rate limits, CSRF header check, Mongo sanitisation |
| Testing | Jest + Supertest integration tests, Playwright browser checks |
| Deployment | Vercel (static React app + Express serverless function), MongoDB Atlas |

## Architecture

```text
Browser
  │  React SPA (Vite build)
  │  fetch('/api/...', credentials: 'include')
  ▼
Vercel
  ├── /            → client/dist (static assets, SPA fallback)
  └── /api/*       → api/[...all].js → server/src/app.js (Express)
                                        │
                                        ├── routes + middleware
                                        ├── services (Kere Score, seed, serializers)
                                        └── Mongoose models
                                              │
                                              ▼
                                        MongoDB Atlas
```

The same Express app runs in two ways:

- **Local:** `npm run dev` starts the API on port 5001 and Vite on 5173 with an API proxy.
  If `MONGODB_URI` is empty, an in-memory MongoDB instance is created and seeded.
- **Vercel:** one project serves the built client and routes `/api/*` to a catch-all
  serverless function. The Mongo connection is cached across warm invocations.

## Run it locally

Requirements: Node.js 20+ and npm 10+.

```bash
git clone https://github.com/Karan-Raj-KR/namma-kere.git
cd namma-kere
npm install
npm run dev
```

Open <http://localhost:5173>. The API runs on <http://localhost:5001> and the health
check is at <http://localhost:5001/api/health>.

No database setup is needed for local development. With no `MONGODB_URI`, the API boots
an in-memory MongoDB, seeds 10 real Bengaluru lakes, 11 users, 28 reports and 5 cleanups,
and resets when the process restarts.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Citizen | `citizen@nammakere.in` | `Citizen@123` |
| Lake official | `official@nammakere.in` | `Official@123` |
| Admin | `admin@nammakere.in` | `Admin@123` |

A second official account, `official2@nammakere.in`, uses the same official password.

### Environment variables

Create a `.env` in the repository root for production-like runs. Local development
works without one.

| Variable | Purpose | Example |
| --- | --- | --- |
| `PORT` | Local API port | `5001` |
| `NODE_ENV` | Enables production guards and secure cookies | `production` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://.../namma_kere` |
| `JWT_SECRET` | Long random signing secret | 64+ random characters |
| `CLIENT_ORIGIN` | Allowed browser origin(s), comma separated | `https://namma-kere.vercel.app` |
| `AUTO_SEED` | Seed demo data when the database is empty | `true` |
| `VITE_API_URL` | Only when the API is on a different origin | leave empty |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run API and client together with hot reload |
| `npm run build` | Build the React client into `client/dist` |
| `npm start` | Run the API in production mode (serves the built client locally) |
| `npm test` | Run all 32 Jest + Supertest tests |
| `npm run seed --workspace server` | Seed a configured database explicitly |

## API overview

All routes are prefixed with `/api`. Reads are public; writes require a session, and
role rules are enforced per route.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Service and database health |
| `POST` | `/auth/register` | Public | Create a citizen account |
| `POST` | `/auth/login` | Public | Sign in and set the JWT cookie |
| `POST` | `/auth/logout` | Public | Clear the session cookie |
| `GET` | `/auth/me` | Public | Session probe (`user: null` when anonymous) |
| `PATCH` | `/auth/me` | Signed in | Update own name or ward |
| `GET` | `/lakes` | Public | Lake directory with computed Kere Scores |
| `GET` | `/lakes/:slug` | Public | Lake detail with reports and cleanups |
| `PATCH` | `/lakes/:id/assign` | Admin | Assign or unassign an official |
| `GET` | `/reports` | Public | Filter by lake, status, category, severity, owner |
| `POST` | `/reports` | Citizen+ | File a report |
| `GET` | `/reports/:id` | Public | Report with photo and full timeline |
| `POST` | `/reports/:id/upvote` | Citizen+ | Confirm or unconfirm an issue |
| `PATCH` | `/reports/:id/status` | Official/Admin | Move through the status flow with a note |
| `GET` | `/events` | Public | Upcoming or past cleanups |
| `POST` | `/events` | Official/Admin | Publish a cleanup for an assigned lake |
| `POST` | `/events/:id/rsvp` | Citizen+ | Join or leave a cleanup |
| `PATCH` | `/events/:id/status` | Official/Admin | Cancel or restore a cleanup |
| `GET` | `/stats/overview` | Public | Home-page city totals |
| `GET` | `/stats/me` | Signed in | Role-specific dashboard totals |
| `GET` | `/stats/admin` | Admin | Citywide analytics |
| `GET` | `/admin/users` | Admin | Search users and roles |
| `PATCH` | `/admin/users/:id/role` | Admin | Promote or demote a user |

State-changing requests must include `X-Requested-With: NammaKere`, which blocks
simple cross-site form posts. The client sends it automatically.

## Kere Score

Every lake starts at **100**. Active reports subtract points by severity and age.
Recently resolved reports add a small recovery credit. The score is calculated on the
server for every lake response, so it is never stale client-side.

```text
score = 100 − Σ severity penalty × age factor + min(recovery credit, 10)

severity penalty   low 5   ·   medium 11   ·   high 20
age factor         1.0 at day 0 → 2.0 at 45+ days
recovery credit    +2 per resolution in the last 30 days, capped at 10
status bands       70–100 healthy   ·   40–69 watch   ·   0–39 critical
```

Rejected reports do not count against a lake. See
`server/src/services/healthScore.js` and its unit tests.

## Security

- Passwords hashed with bcrypt (12 rounds) and never returned by the API.
- JWT stored in an `httpOnly`, `sameSite=lax` cookie; `secure` in production.
- Role checks plus resource-ownership checks on every official action.
- Zod validation and length limits on all write payloads.
- CSRF verification header on state-changing requests.
- Auth, write and global API rate limits.
- Helmet with a strict Content Security Policy, CORS allow-list and Mongo operator
  sanitisation.
- Photo uploads are validated as image data URLs and compressed client-side.
- Admins cannot change their own role or remove the last admin.

## Testing

```bash
npm test
```

- **32/32 backend tests pass** across two suites: API integration (26) and Kere Score
  unit tests (6).
- A Playwright end-to-end pass covers registration, login, report filing, upvoting,
  cleanup RSVP, official status progression, cleanup creation, admin role changes and
  lake reassignment: **12/12 checks passed** with no browser console or page errors.
- Desktop and mobile QA covered all pages with no horizontal overflow and no failed
  image loads.

Full evidence and the scenario table are in [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Deployment

The project deploys as one Vercel project backed by a free MongoDB Atlas cluster.

1. Create an Atlas M0 cluster and a database user.
2. Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` and `AUTO_SEED=true` in Vercel.
3. Deploy. The first API request seeds the empty database.

Step-by-step instructions, screenshots of the expected result and troubleshooting are
in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

**Live demo:** <https://namma-kere.vercel.app>

The site and all client/API routes are deployed. For the final production database
step, create a free Atlas M0 cluster and run:

```bash
./scripts/finalize-deploy.sh
```

The script validates the Atlas URI, stores it as a sensitive Vercel variable, redeploys,
and verifies the health endpoint, seeded lakes and a demo admin login.

## Documentation

| Document | Contents |
| --- | --- |
| [Project documentation](docs/PROJECT_DOCUMENTATION.md) | Problem, requirements, architecture, data model, API, security, design |
| [Test report](docs/TEST_REPORT.md) | Automated and manual test evidence, known issues |
| [Deployment guide](docs/DEPLOYMENT.md) | Atlas + Vercel setup and verification |
| [Demo video](docs/demo/namma-kere-demo.mp4) | 92-second captioned walkthrough (4.4 MB) |
| [Demo script](docs/DEMO_SCRIPT.md) | Timed walkthrough for the presentation |
| [Viva Q&A](docs/VIVA_QA.md) | Prepared answers with code references |
| [Sprint board](docs/SPRINT_BOARD.md) | Sprint plan, task board, worklog template |

## Team

| Role | Name | GitHub |
| --- | --- | --- |
| Scrum Master | _to be filled_ | _to be filled_ |
| Pre-Development Lead | _to be filled_ | _to be filled_ |
| Front-End Developer | _to be filled_ | _to be filled_ |
| Back-End Developer | _to be filled_ | _to be filled_ |
| Tester / Deployer | _to be filled_ | _to be filled_ |

Team names in the app live in `client/src/data/team.js`. Replace the placeholders before
submission. Do not invent commit history or worklog entries for teammates — each member
should commit their own work.

## Academic note

Namma Kere is a student project for the CIA3 assessment. It is not an official BBMP or
BWSSB service. Lakes, reports and accounts are seeded for demonstration; the lake names
and neighbourhoods are real. Please report civic issues through official channels as
well.

---

Made with care beside the lake. · MERN · CIA3 · 2026
