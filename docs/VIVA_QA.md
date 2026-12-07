# Namma Kere — Viva Questions and Answers

Prepared answers for the CIA3 viva. Each answer points to the file that proves it, so an
examiner can verify the claim in the repository rather than take it on trust.

**Repository:** <https://github.com/Karan-Raj-KR/namma-kere>
**Live app:** see the README (URL added after deployment)
**Demo accounts:** citizen / official / admin — passwords in the README and seed file.

---

## 1. Project basics

### Q1. What is Namma Kere, in one sentence?

A citizen-powered lake health platform for Bengaluru where citizens report pollution,
neighbours confirm it, the assigned lake official acts with a public note, and every lake
carries a computed health score.

“Namma Kere” (ನಮ್ಮ ಕೆರೆ) means “our lake”. The tagline is “Our lakes. Our job.”

### Q2. What exact problem does it solve?

Bengaluru's lakes are surrounded by dense neighbourhoods and stormwater drains. When
sewage, froth, garbage, encroachment or a fish kill appears, complaints travel through
phone calls, WhatsApp forwards and social posts. The next neighbour cannot see:

- whether the issue was already reported,
- which official is responsible,
- what action was taken,
- whether the lake is improving.

Namma Kere creates the missing **shared, durable public record** between a citizen's
observation and an official's action. It is not a general social network and not a
replacement for BBMP/BWSSB channels.

### Q3. Who are the users and what can each role do?

| Role | Main abilities |
| --- | --- |
| Citizen | Register, browse, file reports, confirm another citizen's report, RSVP to cleanups, view their dashboard |
| Lake official | Everything a citizen can do, plus verify / start / resolve / reject reports on **assigned lakes**, publish and cancel cleanups for those lakes |
| Admin | Everything, plus assign officials to lakes, promote/demote users, reopen rejected reports, see citywide analytics |

Permissions are summarised in `README.md` and enforced in
`server/src/middleware/auth.js` and the route files.

### Q4. Why did you choose this problem?

It is local, specific and verifiable. Lake pollution in Bengaluru is visible in Bellandur,
Varthur, Agara and Hebbal; the accountability gap is real and does not require a
government API to demonstrate. It also gives three genuinely different roles, which makes
role-based access control meaningful instead of decorative.

---

## 2. Architecture and stack

### Q5. Why MERN?

- **MongoDB** stores reports with nested status updates and upvote arrays naturally.
- **Express** keeps the API small and explicit, which suits a student project that must be
  explainable line by line.
- **React** fits a highly interactive, role-dependent UI: filters, tabs, modals, dashboards.
- **Node.js** lets the whole team use one language and one package manager.

The trade-off is that MongoDB is not the best fit for highly relational reporting. At this
scale the document model is simpler; at city scale a relational or hybrid store with
stronger constraints would deserve consideration.

### Q6. Draw the architecture.

```text
Browser (React SPA)
   │  fetch('/api/...', credentials: 'include')
   ▼
Vercel
   ├── /        → client/dist (static)
   └── /api/*   → api/[...all].js → server/src/app.js (Express)
                                      ├── middleware: helmet, CORS, JSON, cookies,
                                      │   sanitise, CSRF, rate limit
                                      ├── routes → models → MongoDB
                                      └── services: Kere Score, seed, serializers
                                                   │
                                                   ▼
                                            MongoDB Atlas
```

Locally, Vite proxies `/api` to Express on port 5001. In production, one Vercel project
serves both the static client and the API function.

### Q7. Walk me through one request end to end.

Using “file a report”:

1. `ReportIssue.jsx` validates the form client-side for fast feedback.
2. `client/src/lib/api.js` sends `POST /api/reports` with
   `credentials: 'include'` and `X-Requested-With: NammaKere`.
3. `server/src/app.js` has already applied Helmet, CORS, the JSON body limit, cookie
   parsing, Mongo sanitisation, the CSRF guard and the API rate limiter.
4. The database middleware calls `connectDB()` and `ensureSeed()`.
5. `server/src/routes/reports.js` runs `protect`, `writeLimiter`, `validate(reportSchema)`
   and the handler.
6. Zod rejects thin titles/descriptions. The handler loads the lake, copies its assigned
   official onto `assignedTo`, and creates the report.
7. `serializeReport()` returns a stable shape without exposing internals.
8. The client redirects to `/reports/:id` and shows the public timeline.

### Q8. Why is there a catch-all `api/[...all].js`?

Vercel treats every file under `api/` as a serverless function. A single catch-all keeps
one Express app as the source of truth instead of duplicating routes as separate
functions. It also normalises the URL so the same `/api/...` routes work whether Vercel
passes the path with or without the prefix. See `api/[...all].js` and `vercel.json`.

### Q9. How does the database connection work on serverless?

`server/src/config/db.js` caches the connection promise on `global`. Warm invocations
reuse the pool instead of opening a new connection per request. A failed connection
clears the promise so the next request can retry.

### Q10. What happens locally with no MongoDB installed?

If `MONGODB_URI` is empty and `NODE_ENV` is not production, `mongodb-memory-server` starts
an in-memory MongoDB, seeds it, and discards it when the process exits. This makes
`npm install && npm run dev` work on any machine with no external setup.

In production, a missing `MONGODB_URI` throws at startup instead of silently running an
empty temporary database. That guard is deliberate: a demo that looks alive but has lost
its data is worse than a loud failure.

---

## 3. Data model

### Q11. Describe the collections.

| Collection | Purpose | Key fields |
| --- | --- | --- |
| `users` | Accounts and roles | name, email (unique), password hash, role, ward |
| `lakes` | Real Bengaluru lakes | name, slug (unique), area, ward, coords, official |
| `reports` | Pollution reports | lake, reporter, category, severity, status, landmark, photo, upvotes, assignedTo, updates[] |
| `events` | Cleanup drives | lake, title, description, startsAt, meetingPoint, capacity, attendees[], createdBy, status |

Full field tables are in `docs/PROJECT_DOCUMENTATION.md` §9 and the schemas are in
`server/src/models/`.

### Q12. Why embed `updates` inside a report instead of a separate collection?

The timeline is always read with its report, is bounded in practice (a handful of status
changes), and is append-only. Embedding avoids a join on the most common detail request.
If updates became high-volume or needed independent querying, a separate `report_updates`
collection would be the better choice.

### Q13. Why copy `assignedTo` onto the report when the lake already has an official?

It preserves history. If a lake is reassigned, existing open reports are transferred
deliberately in the assignment route, while the update history still records who acted.
It also makes the official's queue a simple indexed query:
`{ assignedTo, status }`.

### Q14. What indexes exist?

- `User.email` unique and indexed, `User.role` indexed.
- `Lake.slug` unique.
- `Report`: `{ lake, status, createdAt }`, `{ status, severity, createdAt }`,
  `{ assignedTo, status }`.
- `Event.startsAt` indexed.

These match the actual filters: lake pages, active queues, official queues and upcoming
cleanups.

### Q15. Why MongoDB over PostgreSQL?

For this domain the report document, its embedded timeline and its upvote list are read
together, and the schema is still evolving. MongoDB keeps that simple. The honest
trade-off: PostgreSQL would give stronger relational integrity, easier aggregate
reporting and transactions. For a production civic system with ward-level SLAs, a
relational core plus a document store for media would be reasonable.

---

## 4. Authentication and security

### Q16. How does authentication work?

1. Registration hashes the password with bcrypt (12 rounds) in a pre-save hook.
2. Login compares the password with `bcrypt.compare`.
3. On success the server signs a JWT containing only the user id (`sub`), with a 7-day
   expiry and the issuer `namma-kere`.
4. The token is set in the `nk_token` cookie: `httpOnly`, `sameSite=lax`, `secure` in
   production, `path=/`.
5. On each request, `protect` or `optionalAuth` reads the cookie (or a Bearer token for
   tooling), verifies the JWT and loads the user.
6. Logout clears the cookie.

Code: `server/src/middleware/auth.js`, `server/src/routes/auth.js`.

### Q17. Why a cookie instead of `localStorage`?

`localStorage` is readable by any JavaScript running on the page, so an XSS bug can steal
the token. An `httpOnly` cookie is not readable from JavaScript. `sameSite=lax` also
reduces cross-site request risk. The cost is that cookie auth needs CSRF protection,
which is why the custom-header guard exists.

### Q18. Where is the JWT secret and what happens if it leaks?

It comes from `JWT_SECRET`. In production, startup fails if it is missing; there is no
fallback secret. If it leaks, an attacker could forge tokens, so it must be rotated and
stored only in Vercel's environment variables. Rotating it invalidates every existing
session, which is an acceptable emergency response.

### Q19. How does CSRF protection work?

`csrfGuard` in `server/src/middleware/auth.js` rejects every non-GET/HEAD/OPTIONS request
that does not carry `X-Requested-With: NammaKere`. A cross-site HTML form cannot set a
custom header, and a cross-origin `fetch` that tries is blocked by CORS preflight because
the origin is not in `CLIENT_ORIGIN`. The client helper adds the header automatically.

This is a defence-in-depth layer on top of `sameSite=lax`, not a replacement for it.

### Q20. Isn't a custom header security by obscurity?

No. The protection comes from the browser's CORS and form rules: an attacker's page cannot
make the browser attach an arbitrary header to a credentialed cross-origin request
without an approved preflight. The header value itself is not a secret; the ability to
set it is what a cross-site attacker lacks.

### Q21. How is XSS handled?

- React escapes interpolated text by default; the app does not use
  `dangerouslySetInnerHTML`.
- Helmet sets a Content Security Policy that allows scripts only from the same origin.
- Photo values are validated as image data URLs and rendered as image sources, not HTML.
- User-controlled strings are length-limited by Zod.

No system is XSS-proof, but these layers remove the common paths, and the httpOnly cookie
means an XSS bug cannot directly read the session token.

### Q22. How is NoSQL injection prevented?

`express-mongo-sanitize` strips keys containing `$` or dots before routes see them. Zod
also validates types and enums, and query parameters are parsed explicitly rather than
passed through to Mongoose. See `server/src/app.js` and the query parsing in
`server/src/routes/reports.js`.

### Q23. How are passwords protected?

- bcrypt with 12 rounds and a per-password salt.
- `select: false` on the password field, so normal queries never load it.
- `toSafeJSON()` and the serializers never include it.
- Login returns the same message for an unknown email and a wrong password, avoiding
  account enumeration.
- Auth routes are limited to 40 attempts per 15 minutes per IP.

### Q24. What stops an official from editing another official's lake?

Two server-side checks, depending on the action:

- Reports: `canManageReport()` allows an admin, the report's `assignedTo`, or the official
  who owns the lake. Otherwise it throws `403`.
- Events: the create route loads the lake and rejects an official whose id is not the
  lake's `official`.

The UI also hides actions the user cannot take, but that is convenience only. Removing the
button with DevTools does not grant access.

### Q25. What admin guardrails exist?

- An admin cannot change their own role.
- The last remaining admin cannot be demoted.
- Demoting an official clears their lake assignments and detaches their active reports.
- Reassigning a lake transfers open reports to the new official.
- Role changes take effect on the next request because the role is read from the database,
  not trusted from the JWT.

Code: `server/src/routes/admin.js`, `server/src/routes/lakes.js`.

### Q26. Why store the role in the database instead of the JWT?

A JWT is a snapshot. If an admin demotes someone, a token carrying `role: official` would
keep working until expiry. Storing only the user id in the token and loading the user on
each request means role changes apply immediately. The cost is one indexed database read
per authenticated request, which is acceptable at this scale.

---

## 5. Report workflow and Kere Score

### Q27. Explain the report status flow.

```text
open ──▶ verified ──▶ in_progress ──▶ resolved
  │          │             │
  └──────────┴─────────────┴──▶ rejected ──▶ open (admin only)
```

`ALLOWED_TRANSITIONS` in `server/src/routes/reports.js` is the single source of truth.
Resolving or rejecting requires a note of at least five characters, so a citizen always
sees a reason. Every change appends `{ by, status, note, at }` to the report's timeline.

### Q28. Why force a note?

Because the product's value is the public record. A status change without a note creates a
green badge but no accountability. The requirement is enforced by both the API and the
status modal.

### Q29. Explain the Kere Score.

```text
score = clamp(round(100 − Σ severity weight × age factor + recovery), 0, 100)

weights   low 5 · medium 11 · high 20
age      1 + min(ageDays, 45) / 45     (1.0 at day 0, 2.0 at 45+ days)
recovery min(10, 2 × reports resolved in the last 30 days)
active   open, verified, in_progress
```

Bands: 70–100 healthy, 40–69 watch, 0–39 critical.

Example: two high reports 10 days old and one fresh medium:

```text
age factor = 1 + 10/45 = 1.222
penalty = 2 × 20 × 1.222 + 11 = 59.9
score = round(100 − 59.9) = 40  →  Watch
```

Code and unit tests: `server/src/services/healthScore.js`,
`server/tests/healthScore.test.js`.

### Q30. Why those weights and that age curve?

They are a transparent heuristic, not a scientific water-quality index. High-severity
issues such as sewage or a fish kill should dominate; a report left open for weeks is a
worse failure than one filed yesterday; and recent fixes should show visible progress,
capped so a lake cannot buy its way back to 100 with old resolutions. The constants live
in one file and are unit-tested, so they can be tuned with evidence later.

### Q31. Why compute the score on the server?

It depends on report age, which changes without any write. Computing on every lake request
keeps it honest and consistent for every visitor. `healthByLake()` loads only the needed
fields once, groups in memory, and returns a map, so the lake directory does not run one
query per lake.

### Q32. How do you avoid N+1 queries on the lakes page?

`healthByLake()` runs a single `Report.find()` with a projection of five fields, groups
the results by lake id, and computes each score in memory. The lakes route then merges
that map with one lake query. That is two queries regardless of lake count.

### Q33. What happens when a report is rejected?

Rejected reports do not subtract from the score and do not count as resolutions. An admin
can reopen a rejected report to `open`, which puts it back into the active penalty.

### Q34. Can a citizen confirm their own report or confirm twice?

No. The upvote route compares the reporter id with the session user and returns `400` for
a self-confirmation. It toggles the user id in the `upvotes` array, so a second request
removes the confirmation. The button is disabled for the reporter, but the API is the real
guard.

Rare double-click concurrency is mitigated by the client's busy state; a fully atomic
version would use `$addToSet` / `$pull`. This is noted as a small future improvement.

---

## 6. Cleanups, dashboards and analytics

### Q35. How do cleanups work?

An official or admin creates an event for an assigned lake with title, description,
start time, meeting point and capacity. Citizens toggle an RSVP. The API rejects cancelled
events, enforces capacity, and blocks duplicate attendance. Officials can cancel or restore
their own events; admins can manage any event.

### Q36. What does the official dashboard show?

- Assigned lakes with their current scores.
- A priority-sorted active queue for those lakes.
- Upcoming cleanups the official hosts, with RSVP counts.
- Status controls on each report.
- A “Host cleanup” action limited to assigned lakes.

Code: `client/src/components/dashboard/OfficialPanel.jsx`.

### Q37. What does the admin dashboard show?

Citywide totals, resolution rate, average resolution time, reports by status and category,
a trend chart, lake assignment controls and a searchable user directory with role changes.
Aggregations are in `server/src/routes/stats.js`; charts are hand-built SVG/HTML in
`client/src/components/Charts.jsx`.

### Q38. How is average resolution time calculated?

From the difference between a report's creation time and its resolution update, averaged
over resolved reports and rounded to one decimal day. The metric is computed server-side
so the dashboard and any future report agree.

---

## 7. Testing and quality

### Q39. What tests exist and what do they prove?

- **32 Jest + Supertest tests**, all passing: public discovery, authentication, report
  lifecycle, RBAC negatives, admin guards, cleanups, and six Kere Score unit tests.
- **12 Playwright browser checks**, all passing: registration, login, report filing,
  upvote, RSVP, official status progression, cleanup creation, admin role change, lake
  reassignment and the public timeline.
- **Visual/responsive QA** at 1440 px and 390 px: no horizontal overflow, no broken
  images, no console or page errors.

Evidence: `docs/TEST_REPORT.md` and `docs/screenshots/`.

### Q40. Why test with an in-memory database?

It gives every run a clean, isolated database with no shared state and no external
service. The suite seeds the same data the app uses, so the tests exercise real Mongoose
models and indexes rather than mocks. The trade-off is that it does not test Atlas network
behaviour; the deployment checklist covers that separately.

### Q41. What is the most important negative test?

That an official cannot touch a lake they do not own, and that a citizen cannot change a
status. Those are the tests that prove RBAC is server-side. The suite asserts `403`/`401`,
not merely that a button is hidden.

### Q42. What did you not test?

- Load and stress behaviour.
- Real Atlas failover and network partitions.
- Cross-browser rendering beyond Chromium.
- Email, SMS or notification delivery (not implemented).
- Penetration testing beyond the built-in guards.

These are stated in `docs/TEST_REPORT.md` rather than hidden.

---

## 8. Frontend and design

### Q43. Why hand-written CSS instead of Tailwind or a component library?

The design is illustration-led: sky gradients, stone walls, offset shadows, chunky
display type and a cat mascot. A custom token and component layer gave precise control
without fighting a utility framework, and it kept the bundle small (about 117 kB CSS,
21 kB gzipped). The cost is that the team owns the design system, which is appropriate
for a design-focused project.

### Q44. How is the UI structured?

- `client/src/pages/` — route-level screens.
- `client/src/components/` — layout, cards, modals, charts, SVG illustrations, UI kit.
- `client/src/context/` — auth and toast providers.
- `client/src/lib/` — API client, fetch hook, formatters, image compression.
- `client/src/styles/` — base, components, pages, dashboard, about, responsive.

One `Dashboard` route renders a role-specific panel, so the three experiences share
layout, tabs and stat cards without duplicating routes.

### Q45. How does the app know who is signed in on refresh?

`AuthContext` calls `GET /api/auth/me` once on mount. The endpoint returns
`200 { user: null }` for anonymous visitors, which lets the client distinguish “signed
out” from a server error. While the probe is in flight the app shows a loader rather than
flashing a signed-out header. Protected routes redirect to login with a `next` path.

### Q46. How is the design accessible?

Semantic landmarks, labelled inputs, visible focus rings, a skip link, `aria-live` toasts,
keyboard-operable modals with focus trapping and Escape to close, `aria-selected` tabs,
and `prefers-reduced-motion` disabling reveals and transforms. Colour contrast was checked
against the ink/sky/cream palette. Accessibility is not perfect, but it is designed in
rather than added at the end.

### Q47. Why is the mobile header nearly opaque?

The original translucent header let page content ghost through while scrolling on small
screens. Below 1024 px it now uses a 0.97-opacity sky background. That was a real finding
from the mobile QA pass, not a guess.

### Q48. Where did the visual language come from?

From the supplied sky/cat/stone-wall presentation moodboard: wide sky, soft clouds, leafy
branches, a stone bund, a black cat and handwritten annotations. The assets are original
SVG components in `client/src/components/Illustrations.jsx`; the fonts are Baloo 2,
DM Sans and Caveat. The cat is named **Kari** and acts as a guide, not decoration.

---

## 9. Deployment and operations

### Q49. Why Vercel and Atlas?

Vercel's free tier serves the static React build and runs the Express API as a serverless
function from the same repository and domain, which avoids CORS and cookie complications.
Atlas M0 is a free managed MongoDB with backups and monitoring. The combination costs
nothing for a demo and is close enough to a real deployment to be credible.

### Q50. What environment variables are required?

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Atlas connection string including the database name |
| `JWT_SECRET` | 64+ random characters for signing sessions |
| `CLIENT_ORIGIN` | Exact browser origin(s) for credentialed CORS |
| `AUTO_SEED` | `true` on the first deploy to seed an empty database |
| `NODE_ENV` | Set by Vercel to `production`; do not override |

`VITE_API_URL` stays empty because the client and API share an origin.

### Q51. What breaks if `CLIENT_ORIGIN` is wrong?

The browser's credentialed request is blocked by CORS, or the login cookie is not accepted,
so the UI appears to sign in and then immediately looks signed out. The fix is to set the
exact `https://…vercel.app` origin with no trailing slash and redeploy. This is the most
common deployment mistake and is documented in `docs/DEPLOYMENT.md`.

### Q52. How is the production database seeded?

`AUTO_SEED=true` makes the first API request call `ensureSeed()`, which checks whether any
users exist. It seeds only an empty database, so it will not overwrite real data. The manual
seed script uses `force: true` and deletes existing data; it is documented as destructive
and intended only for a demo database.

The first page load fires four API calls in parallel, and two cold serverless instances
could otherwise seed at the same time. `ensureSeed()` therefore takes a database-level
lock in the `seed_locks` collection: one instance seeds and writes a completion marker,
while the others wait for it. A lock left by a crashed instance is taken over after two
minutes. Three simultaneous seed calls on an empty database produce exactly one dataset.

### Q53. What about cold starts?

The first request after idle is slower because Vercel starts the function and Atlas may
need to wake. The connection is cached for warm invocations. For a demo this is acceptable;
a production system would add health warm-up, caching and possibly a always-on runtime.

### Q54. How would you scale this?

- Move photo storage to S3/Cloudinary with a CDN and moderation queue.
- Add Redis for shared rate limits and hot lake-score caching.
- Paginate with cursors and move severity/upvote sorting into MongoDB aggregations.
- Add a queue/worker for notifications and image processing.
- Introduce per-ward SLAs, escalation and multiple officials per lake.
- Add observability: structured logs, tracing, error reporting, uptime checks.
- Consider a relational core if reporting and joins grow.

---

## 10. Process and team

### Q55. How was the work split across the five roles?

| Role | Ownership |
| --- | --- |
| Scrum Master | Sprint board, standups, scope control, documentation index, submission |
| Pre-Development Lead | Problem research, personas, requirements, architecture, wireframes |
| Front-End Developer | Design system, React pages, responsive behaviour, accessibility |
| Back-End Developer | Models, API, auth, RBAC, scoring, aggregations, seed |
| Tester / Deployer | Test plan, Jest/Supertest, Playwright QA, Vercel/Atlas deployment |

The detailed board, owners, acceptance criteria and worklog template are in
[SPRINT_BOARD.md](SPRINT_BOARD.md). Team names in the app are placeholders in
`client/src/data/team.js` until each member fills in their own details.

### Q56. How did you use Git?

Feature work on short-lived branches, small commits with imperative messages, pull requests
into `main`, and a review before merge. Commit history is real: each member is expected to
commit their own work. The repository does not contain fabricated teammate commits or
invented daily worklogs; the board provides the template and the team fills it in.

### Q57. What would you do differently with more time?

1. Notifications, because a public record only helps if people return to it.
2. Multiple officials per lake with escalation, which matches how wards actually work.
3. A real map with lake boundaries and report clusters.
4. Object storage and moderation for photos.
5. Duplicate detection by category, lake and proximity.
6. Kannada localisation and voice input.
7. A load test and observability before calling it production-ready.

### Q58. What is the honest limitation of the project?

It is a well-built demonstration, not an official civic service. Reports are seeded,
accounts are shared for the demo, there is no email verification or password reset, and
there is no integration with BBMP/BWSSB. The value is the workflow and the accountability
model, both of which are fully working and tested.

---

## 11. Quick code map

| Concern | File |
| --- | --- |
| Express setup, security headers, CORS, seeding gate | `server/src/app.js` |
| JWT, cookie, RBAC, CSRF guard | `server/src/middleware/auth.js` |
| Zod validation middleware | `server/src/middleware/validate.js` |
| Rate limits | `server/src/middleware/rateLimit.js` |
| Error shape | `server/src/middleware/error.js` |
| Models | `server/src/models/{User,Lake,Report,Event}.js` |
| Auth routes | `server/src/routes/auth.js` |
| Lake routes and assignment | `server/src/routes/lakes.js` |
| Report workflow and upvotes | `server/src/routes/reports.js` |
| Cleanups and RSVP | `server/src/routes/events.js` |
| Dashboards and analytics | `server/src/routes/stats.js` |
| Admin roles and users | `server/src/routes/admin.js` |
| Kere Score | `server/src/services/healthScore.js` |
| Seed data | `server/src/services/seed.js` |
| API serializers | `server/src/services/serializers.js` |
| Serverless entry | `api/[...all].js` |
| Client API helper | `client/src/lib/api.js` |
| Auth context | `client/src/context/AuthContext.jsx` |
| Report form | `client/src/pages/ReportIssue.jsx` |
| Report detail and timeline | `client/src/pages/ReportDetail.jsx` |
| Role dashboards | `client/src/components/dashboard/` |
| Illustrations | `client/src/components/Illustrations.jsx` |
| Design system | `client/src/styles/` |
| Tests | `server/tests/` |
| Deployment config | `vercel.json`, `docs/DEPLOYMENT.md` |

---

## 12. One-minute summary for the examiner

> Namma Kere is a MERN application that gives Bengaluru's lakes a public memory. A citizen
> files a report with a category, severity and optional photo. Neighbours confirm it
> instead of duplicating it. The assigned official verifies, starts work and resolves it,
> and every step requires a public note. A Kere Score computed on the server summarises
> each lake from active reports and recent resolutions. Officials publish cleanups and
> citizens RSVP. Admins assign lakes, manage roles and see citywide analytics.
>
> Security is server-side: bcrypt passwords, a JWT in an httpOnly cookie, role and
> ownership checks on every restricted action, Zod validation, CSRF headers, rate limits
> and Helmet. The app is tested with 32 Jest/Supertest tests and 12 Playwright end-to-end
> checks, all passing, and deployed on Vercel with MongoDB Atlas.

---

Namma Kere · Viva Q&A · CIA3 2026
