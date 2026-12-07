# Namma Kere — Project Documentation

**Project:** Namma Kere (ನಮ್ಮ ಕೆರೆ, “Our Lake”)
**Tagline:** Our lakes. Our job.
**Assessment:** MERN stack CIA3 project, 2026
**Repository:** <https://github.com/Karan-Raj-KR/namma-kere>

---

## 1. Abstract

Namma Kere is a full-stack MERN application that gives Bengaluru's lakes a shared public
memory. Citizens report lake issues such as sewage inflow, froth, garbage dumping,
encroachment and fish kills. The report becomes a permanent record with a location,
severity, optional photo and a public timeline. Neighbours confirm the issue, the
assigned lake official moves it through verification and action, and an admin can assign
officials and govern access.

Every lake has a computed **Kere Score** that summarizes its current health from active
reports and recent resolutions. Officials also publish cleanup drives that citizens can
join. The interface uses an original sky, stone-wall and black-cat visual language so the
civic tool feels approachable rather than bureaucratic.

The system is built with React, Express, MongoDB and Node.js, secured with JWT cookies,
bcrypt password hashing, role-based access control, Zod validation, CSRF protection and
rate limiting, and deployed as a single Vercel project with MongoDB Atlas.

## 2. Problem statement

Bengaluru's lakes are surrounded by dense neighbourhoods, stormwater drains, tech parks
and expanding wards. When a lake is polluted, a citizen usually has no durable way to
report it. Complaints move through phone calls, WhatsApp forwards and social media posts.
The next neighbour cannot tell:

- whether the issue was already reported,
- which official is responsible,
- what action was taken, or
- whether the lake is getting better or worse.

Officials, in turn, receive scattered, duplicated and often incomplete complaints. There
is no simple public record connecting a citizen's observation to an official's action.
The result is repeated reporting, lost context and weak accountability.

**The gap is not concern. The gap is a shared, durable record.**

## 3. Objectives

1. Provide a one-minute report flow for citizens with category, lake, severity, landmark,
   description and an optional compressed photo.
2. Let neighbours confirm an existing report instead of creating duplicates.
3. Give lake officials a role-scoped queue and a strict, auditable status workflow.
4. Make every status change public, with the official's name and a note.
5. Summarize lake health with a transparent, server-computed Kere Score.
6. Let officials publish cleanup drives and citizens RSVP.
7. Give admins lake assignment, role management and citywide analytics.
8. Enforce every permission on the server, not only in the interface.
9. Keep the design responsive, accessible and visually distinctive.
10. Deploy the complete application with a public URL and document the process.

## 4. Scope

### In scope

- Public lake directory and lake detail pages.
- Citizen registration, login, report filing, report confirmation and cleanup RSVP.
- Official dashboard, lake queue, status progression and cleanup publishing.
- Admin dashboard, lake assignment, role management and analytics.
- Kere Score computation and status bands.
- JWT cookie authentication, RBAC and input validation.
- Automated backend tests and browser-based end-to-end checks.
- Production deployment configuration for Vercel + MongoDB Atlas.

### Out of scope

- Integration with BBMP/BWSSB complaint systems.
- SMS or email notifications.
- Native mobile applications.
- GIS map tiles or polygon-based lake boundaries.
- Payment, donation or volunteer-hour tracking.
- Real-time websockets (data refreshes on navigation and after actions).
- Public photo moderation tooling beyond validation and admin oversight.

## 5. Users and personas

### 5.1 Citizen — “Priya, 29, HSR Layout”

Walks her dog around Agara Lake. Notices grey water entering the lake and wants the ward
to act. She does not want to file a police complaint or chase a phone number. She wants
one place to report it, see that others have noticed the same thing and know when it is
fixed.

**Needs:** fast reporting, visible status, proof that action happened.

### 5.2 Lake official — “Anita, Ward 150”

Responsible for five lakes. Receives reports from citizens, many of them duplicates or
vague. Needs a prioritized queue, the authority to act only on her own lakes, a way to
publish what was done and a record she can point to later.

**Needs:** scoped queue, status workflow, public notes, cleanup hosting.

### 5.3 Administrator — “Arjun, city admin”

Oversees lake assignments, officials and access. Needs citywide trends, the ability to
reassign a lake when an official changes, and guardrails against accidental lockout.

**Needs:** assignment controls, role management, analytics, audit-safe rules.

## 6. Functional requirements

### 6.1 Public discovery

| ID | Requirement |
| --- | --- |
| FR-01 | Anyone can browse all lakes with area, ward, Kere Score and open/resolved counts. |
| FR-02 | Lakes can be searched by name, area or ward, filtered by health status and sorted by score or name. |
| FR-03 | A lake page shows its score, assigned official, recent reports and upcoming cleanups. |
| FR-04 | Public report pages show the issue, photo, confirmations and full status timeline. |
| FR-05 | Upcoming and past cleanups are listed separately with capacity and attendance. |

### 6.2 Citizen

| ID | Requirement |
| --- | --- |
| FR-06 | A visitor can register with name, optional ward, email and a password of at least 8 characters containing a letter and a number. |
| FR-07 | A registered citizen can sign in and maintain a session for seven days. |
| FR-08 | A citizen can file a report with lake, category, title, description, severity, landmark and optional photo. |
| FR-09 | A citizen cannot confirm their own report. |
| FR-10 | A citizen can confirm or unconfirm another citizen's report once. |
| FR-11 | A citizen can RSVP to an upcoming cleanup and release the spot later. |
| FR-12 | A citizen dashboard shows their reports, confirmations and joined cleanups. |

### 6.3 Lake official

| ID | Requirement |
| --- | --- |
| FR-13 | An official sees only reports assigned to them or to lakes they own. |
| FR-14 | An official can move a report through the allowed status transitions with a public note. |
| FR-15 | An official cannot act on a report from a lake they do not own. |
| FR-16 | An official can publish a cleanup only for an assigned lake. |
| FR-17 | An official can cancel or restore their own cleanup. |
| FR-18 | An official dashboard lists assigned lakes, high-priority reports, their cleanups and RSVP counts. |

### 6.4 Administrator

| ID | Requirement |
| --- | --- |
| FR-19 | An admin can assign or unassign an official for any lake. |
| FR-20 | Reassigning a lake transfers its open reports to the new official. |
| FR-21 | An admin can promote or demote a user between citizen, official and admin. |
| FR-22 | An admin cannot change their own role or demote the last admin. |
| FR-23 | Demoting an official clears their lake assignments and active queue. |
| FR-24 | An admin sees citywide totals, resolution rate, average resolution time, status and category charts. |
| FR-25 | An admin can reopen rejected reports. |

### 6.5 System

| ID | Requirement |
| --- | --- |
| FR-26 | The API computes the Kere Score on every lake response. |
| FR-27 | Every write is validated on the server. |
| FR-28 | Every status change records the actor, status, note and timestamp. |
| FR-29 | The database seeds demo data only when it is empty. |
| FR-30 | Production startup refuses to run without `MONGODB_URI` and `JWT_SECRET`. |

## 7. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Security | Passwords hashed with bcrypt; JWT in `httpOnly` cookie; RBAC and ownership checks on the server; CSRF header check; rate limits; Helmet CSP; Mongo operator sanitisation. |
| Performance | Lake scores use a single grouped report query, not N+1 queries. Production client bundle is under 340 KB (about 98 KB gzipped). |
| Usability | Report flow completes in one page; destructive or state-changing actions use explicit labels; errors are announced in context. |
| Accessibility | Semantic landmarks, labelled form fields, visible focus states, `aria-live` toasts, keyboard-operable modal, reduced-motion support, colour contrast checked in the design system. |
| Responsiveness | Tested at 1440 px, 1024 px, 768 px and 390 px without horizontal overflow. |
| Maintainability | Route/controller separation, shared serializers, service layer for scoring, small reusable UI components, CSS split by concern. |
| Testability | Jest + Supertest integration tests against an isolated in-memory database. |
| Portability | One command local start with no external database; one Vercel project for the deployed app. |

## 8. System architecture

### 8.1 High-level view

```text
┌──────────────────────────────┐
│         React client         │
│  pages · contexts · CSS      │
│  fetch('/api', cookie)       │
└──────────────┬───────────────┘
               │ HTTPS / JSON
┌──────────────▼───────────────┐
│        Express REST API      │
│  routes → middleware → data  │
│  Zod · auth · RBAC · limits  │
└──────────────┬───────────────┘
               │ Mongoose
┌──────────────▼───────────────┐
│          MongoDB             │
│  users · lakes · reports     │
│  events                      │
└──────────────────────────────┘
```

### 8.2 Repository layout

```text
namma-kere/
├── api/
│   └── [...all].js          Vercel catch-all → Express app
├── client/
│   ├── index.html
│   └── src/
│       ├── components/      layout, cards, modals, SVG illustrations, UI kit
│       ├── context/         auth and toast providers
│       ├── data/            team placeholders
│       ├── lib/             API client, formatters, fetch hook, image compression
│       ├── pages/           Home, Lakes, LakeDetail, ReportIssue, ReportDetail,
│       │                    Events, Login, Register, Dashboard, About, NotFound
│       └── styles/          base, components, pages, dashboard, about, responsive
├── server/
│   ├── src/
│   │   ├── config/          database connection + in-memory fallback
│   │   ├── middleware/      auth, validation, rate limits, errors
│   │   ├── models/          User, Lake, Report, Event
│   │   ├── routes/          auth, lakes, reports, events, stats, admin
│   │   ├── services/        Kere Score, seed, serializers
│   │   └── utils/           async handler, API errors, text helpers
│   └── tests/               API integration + scoring unit tests
├── docs/                    this document, test report, deployment, demo, viva, sprints
├── vercel.json
└── package.json             npm workspaces + combined scripts
```

### 8.3 Request lifecycle

1. React calls `api('/reports', …)`; the helper adds `X-Requested-With: NammaKere` and
   `credentials: 'include'`.
2. Vercel routes `/api/*` to the catch-all function. Locally, Vite proxies `/api` to the
   Express server on port 5001.
3. Helmet, CORS, body limits, cookie parsing, compression, Mongo sanitisation and the
   CSRF header check run in order.
4. The API rate limiter and database/seed middleware run.
5. The route validates input with Zod, resolves the session, checks the role and resource
   ownership, then reads or writes through Mongoose.
6. Serializers convert documents into a stable API shape. Photos are omitted from list
   responses and included only in report detail.
7. Errors flow through a single error handler with a consistent
   `{ error: { message, code, details } }` shape.

### 8.4 Database connection strategy

- **Local:** if `MONGODB_URI` is absent, `mongodb-memory-server` starts an in-memory
  MongoDB. The database is seeded and discarded with the process.
- **Vercel:** `connectDB()` caches the connection promise on `global` so warm serverless
  invocations reuse it instead of opening a new pool per request.
- **Production guard:** with `NODE_ENV=production` and no `MONGODB_URI`, startup fails
  loudly instead of silently starting an empty temporary database.

## 9. Data model

### 9.1 User

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | 2–80 characters |
| `email` | String | Unique, lowercase, indexed |
| `password` | String | bcrypt hash, `select: false` |
| `role` | Enum | `citizen`, `official`, `admin`; indexed |
| `ward` | String | Optional, max 80 |
| `createdAt` / `updatedAt` | Date | Timestamps |

Methods: `comparePassword()`, `toSafeJSON()`. A pre-save hook hashes changed passwords
with 12 bcrypt rounds.

### 9.2 Lake

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, max 120 |
| `slug` | String | Unique, generated from the name |
| `area` | String | Neighbourhood |
| `ward` | String | BBMP ward label |
| `description` | String | 20–1200 characters |
| `coords` | Object | `lat`, `lng` for nearest-lake suggestions |
| `official` | ObjectId → User | Assigned lake official, nullable |

### 9.3 Report

| Field | Type | Notes |
| --- | --- | --- |
| `lake` | ObjectId → Lake | Indexed |
| `reporter` | ObjectId → User | Indexed |
| `category` | Enum | sewage, froth, garbage, encroachment, fishkill, other |
| `title` | String | 8–120 characters |
| `description` | String | 20–2000 characters |
| `severity` | Enum | low, medium, high |
| `status` | Enum | open, verified, in_progress, resolved, rejected |
| `landmark` | String | Optional, max 140 |
| `photo` | String | Optional validated image data URL |
| `upvotes` | ObjectId[] → User | Unique per user by route logic |
| `assignedTo` | ObjectId → User | Copied from the lake's official |
| `updates` | Subdocument[] | `by`, `status`, `note`, `at` |

Indexes: `{ lake, status, createdAt }`, `{ status, severity, createdAt }`,
`{ assignedTo, status }`.

### 9.4 Event

| Field | Type | Notes |
| --- | --- | --- |
| `lake` | ObjectId → Lake | Required |
| `title` | String | Max 140 |
| `description` | String | 20–1200 characters |
| `startsAt` | Date | Indexed |
| `meetingPoint` | String | Max 180 |
| `capacity` | Number | 1–2000 |
| `attendees` | ObjectId[] → User | RSVP list |
| `createdBy` | ObjectId → User | Host |
| `status` | Enum | active, cancelled |

### 9.5 Relationships

```text
User 1 ──── * Report        (reporter)
User 1 ──── * Report        (assignedTo)
User 1 ──── * Event         (createdBy)
User 1 ──── * Lake          (official)
User * ──── * Report        (upvotes)
User * ──── * Event         (attendees)
Lake 1 ──── * Report
Lake 1 ──── * Event
```

### 9.6 Internal collection

| Collection | Purpose |
| --- | --- |
| `seed_locks` | One document that serialises first-run seeding across serverless instances: `status` (`running` / `complete`), `startedAt`, `completedAt`. Not part of the application domain. |

## 10. API design

The API is REST-style and JSON-only. Successful creates return `201`; validation errors
return `400` with field-level details; authentication failures return `401`; permission
failures return `403`; missing resources return `404`; conflicts return `409`; rate
limits return `429`.

### 10.1 Endpoint summary

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Database-aware health check |
| POST | `/api/auth/register` | Public | Create citizen + session |
| POST | `/api/auth/login` | Public | Sign in + session |
| POST | `/api/auth/logout` | Public | Clear cookie |
| GET | `/api/auth/me` | Optional | Session probe |
| PATCH | `/api/auth/me` | Signed in | Update own profile |
| GET | `/api/lakes` | Public | Directory with scores |
| GET | `/api/lakes/:slug` | Public | Detail + reports + events |
| PATCH | `/api/lakes/:id/assign` | Admin | Assign/unassign official |
| GET | `/api/reports` | Public | Filtered list, photos omitted |
| POST | `/api/reports` | Signed in | File report |
| GET | `/api/reports/:id` | Public | Detail with photo and updates |
| POST | `/api/reports/:id/upvote` | Signed in | Toggle confirmation |
| PATCH | `/api/reports/:id/status` | Official/Admin | Status transition + note |
| GET | `/api/events` | Public | Upcoming/past cleanups |
| POST | `/api/events` | Official/Admin | Publish cleanup |
| POST | `/api/events/:id/rsvp` | Signed in | Toggle RSVP |
| PATCH | `/api/events/:id/status` | Official/Admin | Cancel/restore |
| GET | `/api/stats/overview` | Public | Home totals |
| GET | `/api/stats/me` | Signed in | Role dashboard totals |
| GET | `/api/stats/admin` | Admin | Citywide analytics |
| GET | `/api/admin/users` | Admin | User search |
| PATCH | `/api/admin/users/:id/role` | Admin | Change role |

### 10.2 Report query parameters

`GET /api/reports` supports:

| Parameter | Values | Effect |
| --- | --- | --- |
| `lake` | lake id or slug | Filter by lake |
| `status` | `active`, or a specific status | Active includes open, verified, in_progress |
| `category` | category slug | Filter by category |
| `severity` | low / medium / high | Filter by severity |
| `mine` | `1` | Reports filed by the signed-in user |
| `assigned` | `1` | Reports assigned to the signed-in official |
| `sort` | `priority`, `top`, `recent` | Severity-first, upvote-first or newest-first |
| `limit` | 1–100 | Page size |

### 10.3 Status transitions

```text
open ──▶ verified ──▶ in_progress ──▶ resolved
  │          │             │
  └──────────┴─────────────┴──▶ rejected ──▶ open (admin only)
```

Officials can only move forward along the defined transitions. Admins can reopen a
rejected report. `resolved` and `rejected` require a public note of at least five
characters.

## 11. Authentication and authorization

### 11.1 Registration and login

- Registration always creates a `citizen`; officials and admins are promoted by an admin.
- Passwords must be 8–72 characters, contain a letter and a number, and are hashed with
  bcrypt (12 rounds).
- Login returns the same message for an unknown email and a wrong password.
- A JWT containing the user id is signed with `JWT_SECRET`, expires in 7 days and is
  issued by `namma-kere`.
- The token is stored in the `nk_token` cookie: `httpOnly`, `sameSite=lax`, `secure` in
  production, 7-day max age.
- Bearer tokens are accepted as a fallback for API tooling, but the browser never sees
  the cookie value.
- The session probe returns `200 { user: null }` for anonymous visitors so the client can
  distinguish “signed out” from “server error”.

### 11.2 Role and ownership rules

| Action | Citizen | Official | Admin |
| --- | --- | --- | --- |
| File report | ✅ | ✅ | ✅ |
| Confirm report | ✅ not own | ✅ not own | ✅ not own |
| Change status | ❌ | ✅ own lakes | ✅ all |
| Create cleanup | ❌ | ✅ own lakes | ✅ all |
| Cancel cleanup | ❌ | ✅ own events | ✅ all |
| Assign lake | ❌ | ❌ | ✅ |
| Change role | ❌ | ❌ | ✅ |
| Admin analytics | ❌ | ❌ | ✅ |
| Admin user list | ❌ | ❌ | ✅ |

“Own lake” means the lake's `official` field points to the signed-in official, or the
report's `assignedTo` points to them. Hiding a UI action is a convenience; the API
rejects the request regardless.

### 11.3 Additional protections

- **CSRF:** all non-GET requests must include `X-Requested-With: NammaKere`. A cross-site
  HTML form cannot set a custom header.
- **Rate limits:** auth 40 requests / 15 min, writes 120 / 15 min, all API 800 / 15 min.
- **Validation:** Zod schemas for every write payload with explicit bounds.
- **Sanitisation:** `express-mongo-sanitize` strips `$` and dotted operators.
- **Headers:** Helmet with a strict CSP; only self-hosted scripts and Google Fonts are
  allowed; framing is denied.
- **CORS:** allow-list via `CLIENT_ORIGIN`, credentials enabled.
- **Password leakage:** `password` is `select: false` and serializers never return it.
- **Admin lockout:** an admin cannot change their own role, and the last admin cannot be
  demoted.

## 12. Kere Score

### 12.1 Formula

```text
score = clamp(round(100 − Σ penalty + recovery), 0, 100)

penalty  = severity weight × age factor
weights  = low 5 · medium 11 · high 20
age      = 1 + min(ageDays, 45) / 45        (1.0 → 2.0)
recovery = min(10, 2 × resolutions in the last 30 days)
```

Only `open`, `verified` and `in_progress` reports count against a lake. Rejected reports
never affect the score. Resolved reports do not subtract and may add recovery credit.

### 12.2 Bands

| Score | Status | Meaning |
| --- | --- | --- |
| 70–100 | Healthy | No serious active issues |
| 40–69 | Watch | Action needed soon |
| 0–39 | Critical | Serious, ongoing pollution |

### 12.3 Worked example

A lake has two high-severity reports that are 10 days old and one fresh medium report.

```text
age factor        = 1 + 10/45 = 1.222
high penalty      = 2 × 20 × 1.222 = 48.9
medium penalty    = 1 × 11 × 1.0   = 11.0
score             = 100 − 59.9     = 40  →  Watch
```

If one of those reports is resolved within 30 days, the lake gains 2 recovery points
(capped at 10 total). The example is mirrored in the About page so reviewers can see the
calculation without opening the code.

### 12.4 Why the score is server-side

The score depends on report age, which changes without a write. Computing it on every
lake request keeps it honest. `healthByLake()` loads the minimal report fields once,
groups them by lake in memory and returns a map, avoiding a query per lake.

## 13. Frontend design and UX

### 13.1 Visual direction

The interface draws on a Bengaluru lake scene: a wide sky, soft clouds, a stone bund
wall, leafy branches and a black cat named **Kari** who watches the lake. It is inspired
by the supplied presentation moodboard but uses original SVG illustrations. The tone is
warm and neighbourly, never corporate.

| Token | Value | Use |
| --- | --- | --- |
| Ink | `#17181c` | Text, borders, dark cards |
| Sky | `#d9f2ff` → `#f4fbff` | Page backgrounds |
| Leaf | `#4f7f3a` | Primary action, healthy scores |
| Sun | `#f4c44f` | Highlights, stamps |
| Coral | `#e2694f` | High severity, destructive accents |
| Cream / paper | `#fff8e7` / `#fffdf7` | Cards and surfaces |

Typography: **Baloo 2** for chunky display text, **DM Sans** for body copy and **Caveat**
for handwritten annotations. Cards use 2 px ink borders, rounded corners and offset
shadows to feel printed rather than glossy.

### 13.2 Key screens

- **Home:** problem framing, three-step flow, live lake directory preview, city stats,
  recent reports and the next cleanups.
- **Lakes:** search, health filters, sort and a responsive card grid with mini lake art.
- **Lake detail:** hero art, Kere Score gauge, metrics, official card, report list and
  upcoming cleanups.
- **Report issue:** three-step form with category picker, lake and landmark, severity,
  optional photo and a safety guide.
- **Report detail:** category, status, severity, public timeline, confirmation button,
  share action and official status control.
- **Cleanups:** upcoming/past tabs, capacity bars and RSVP controls.
- **Dashboard:** one route, three role-specific panels. Shared stat cards and tabs keep
  the three experiences consistent.
- **About:** project rationale, roles, security, score explanation, architecture, sprints,
  team and document links.
- **Auth:** split layout with original lake art on desktop and a focused form on mobile.

### 13.3 Responsive and accessible behaviour

- Breakpoints at 1120, 1024, 860, 720 and 460 px.
- Mobile navigation becomes a full-width panel with sign-in and report actions.
- The sticky header becomes near-opaque on small screens to prevent ghosting.
- Tables become scrollable containers; stat grids collapse to two columns, then one.
- Modals become bottom sheets on phones with full-width actions.
- `prefers-reduced-motion` disables reveal and transform animations.
- Every input has a visible label; icon-only buttons have accessible names.
- Toasts use `aria-live="polite"`; modal focus is trapped and Escape closes it.
- Skip-to-content link, visible focus rings and semantic landmarks are present.

## 14. Seed data

Seeding runs only when the database is empty, so production data is not overwritten.

| Entity | Count | Notes |
| --- | --- | --- |
| Lakes | 10 | Bellandur, Varthur, Halasuru (Ulsoor), Hebbal, Sankey Tank, Agara, Madiwala, Jakkur, Yele Mallappa Shetty, Kaikondrahalli |
| Users | 11 | 8 citizens, 2 officials, 1 admin |
| Reports | 28 | All six categories, all five statuses, varied severity and age |
| Cleanups | 5 | Four upcoming and one past |

Seed accounts:

| Role | Email | Password |
| --- | --- | --- |
| Citizen | `citizen@nammakere.in` | `Citizen@123` |
| Official | `official@nammakere.in` | `Official@123` |
| Second official | `official2@nammakere.in` | `Official@123` |
| Admin | `admin@nammakere.in` | `Admin@123` |

Seed reports include realistic notes such as BWSSB notifications and temporary bunding,
which make the public timeline meaningful during a demo.

## 15. Process and sprints

The project was delivered in four one-week sprints. The detailed task board, owners,
acceptance criteria and worklog template are in
[SPRINT_BOARD.md](SPRINT_BOARD.md).

| Sprint | Theme | Main outcome |
| --- | --- | --- |
| 1 | Discover and define | Problem research, personas, requirements, architecture, wireframes |
| 2 | Build the core | Models, auth, RBAC, lake and report APIs, seed data, tests |
| 3 | Build the experience | React pages, design system, dashboards, illustrations, responsive QA |
| 4 | Harden and ship | Security review, E2E testing, documentation, deployment, demo |

Roles used across the team: Scrum Master, Pre-Development Lead, Front-End Developer,
Back-End Developer, Tester/Deployer. Names and GitHub handles are placeholders in
`client/src/data/team.js` until the team fills them in.

## 16. Testing and quality

- **Backend:** 32 Jest + Supertest tests, all passing. They cover public discovery,
  authentication, the report lifecycle, RBAC negatives, admin guards, cleanups and the
  Kere Score.
- **Browser E2E:** 12 Playwright checks passed, covering registration, report filing,
  upvoting, RSVP, official status progression, cleanup creation, role changes and lake
  reassignment.
- **Visual QA:** desktop and mobile screenshots of every page; no horizontal overflow,
  no failed image loads, no uncaught console errors.
- **Security checks:** anonymous session probe, CSRF rejection, citizen status rejection,
  official cross-lake rejection, admin-only analytics, self-role guard and last-admin
  guard.

The full evidence table is in [TEST_REPORT.md](TEST_REPORT.md).

## 17. Deployment

The production topology is one Vercel project plus MongoDB Atlas:

- Vercel builds `client/dist` and serves it statically.
- `api/[...all].js` forwards `/api/*` to the Express app.
- The Express app connects to Atlas using `MONGODB_URI`; the connection is cached across
  warm invocations.
- The first request seeds the empty database when `AUTO_SEED=true`; a database-level lock
  ensures concurrent cold starts create only one dataset.
- `CLIENT_ORIGIN` must match the deployment URL for credentialed CORS.
- Cookies are `secure` in production and work over Vercel's HTTPS domain.

Detailed steps and troubleshooting are in [DEPLOYMENT.md](DEPLOYMENT.md).

## 18. Limitations

1. **No notifications.** Citizens must revisit the report or dashboard to see updates.
2. **No email verification or password reset.** Suitable for a demo, not for public
   production without an email provider.
3. **One official per lake.** Real wards may need multiple officials and escalation.
4. **No map/GIS boundaries.** Lake selection is a list plus nearest-coordinate suggestion.
5. **Photos are compressed data URLs.** This keeps deployment simple but limits image
   size and offers no CDN transformations.
6. **No moderation queue.** Admin oversight exists, but there is no pre-publication
   review of citizen photos.
7. **In-memory local database.** Data resets when the local process restarts unless
   `MONGODB_URI` is set.
8. **Demo seed data.** Reports and accounts are illustrative; they are not real complaints.
9. **Rate limits are per instance.** On serverless, limiting is best-effort across warm
   instances rather than a global quota.

## 19. Future work

- Email or WhatsApp notifications for status changes and cleanup reminders.
- Multiple officials per lake with ward-level escalation.
- Map view with lake boundaries and report clusters.
- Object storage and CDN-backed photo uploads with moderation.
- Duplicate detection using category, lake and location proximity.
- Public API and open data export for researchers.
- Kannada localisation and voice input for accessibility.
- SLA timers and escalation when a high-severity report stays open.
- Volunteer hours, cleanup impact summaries and before/after photos.

## 20. References

- MongoDB Atlas documentation — <https://www.mongodb.com/docs/atlas/>
- Mongoose documentation — <https://mongoosejs.com/docs/>
- Express documentation — <https://expressjs.com/>
- React documentation — <https://react.dev/>
- Vite documentation — <https://vite.dev/>
- Vercel functions documentation — <https://vercel.com/docs/functions>
- OWASP ASVS and Password Storage Cheat Sheet — <https://owasp.org/www-project-application-security-verification-standard/>
- Bruhat Bengaluru Mahanagara Palike — <https://bbmp.gov.in/>
- Bangalore Water Supply and Sewerage Board — <https://bwssb.karnataka.gov.in/>

Lake names, wards and neighbourhoods in the seed data are real; the reports and accounts
are fictional demonstrations.

## 21. Appendix — demo accounts

| Role | Email | Password | What to show |
| --- | --- | --- | --- |
| Citizen | `citizen@nammakere.in` | `Citizen@123` | File a report, confirm a neighbour's report, RSVP |
| Official | `official@nammakere.in` | `Official@123` | Queue, status notes, host a cleanup |
| Admin | `admin@nammakere.in` | `Admin@123` | Analytics, assignments, role changes |

## 22. Appendix — local commands

```bash
npm install          # install workspaces
npm run dev          # API :5001 + client :5173
npm test             # 32 backend tests
npm run build        # production client build
npm start            # production API + built client locally
```

Health check: <http://localhost:5001/api/health>

---

Namma Kere · Our lakes. Our job. · MERN · CIA3 · 2026
