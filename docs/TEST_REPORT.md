# Namma Kere — Test Report

| | |
| --- | --- |
| Project | Namma Kere — citizen-powered lake health platform |
| Assessment | MERN stack CIA3, 2026 |
| Report date | 7 December 2026 |
| Overall result | **PASS** — 32/32 backend tests, 12/12 browser E2E checks, no browser errors |
| Repository | <https://github.com/Karan-Raj-KR/namma-kere> |

---

## 1. Objective

Verify that Namma Kere behaves correctly for its three roles, protects restricted actions
on the server, produces correct Kere Scores, handles invalid input safely and renders
without layout or runtime failures on desktop and mobile.

## 2. Test environment

| Component | Version / detail |
| --- | --- |
| Operating system | macOS (Apple silicon) |
| Node.js | v22.23.2 |
| npm | 10.9.8 |
| Client | React 18.3, React Router 6.28, Vite 6.0 |
| Server | Express 4.21, Mongoose 8.9 |
| Test runner | Jest 29.7 + Supertest 7 |
| Test database | `mongodb-memory-server` 10 (isolated, reseeded per suite) |
| Browser automation | Playwright 1.65.2, Chromium Headless Shell 159 |
| Desktop viewport | 1440 × 1000 |
| Mobile viewport | 390 × 844, device scale 2, touch enabled |
| Production build | 337.94 kB JS (97.66 kB gzip), 117.02 kB CSS (21.22 kB gzip) |

Commands used:

```bash
npm test
npm run build
node e2e.js          # Playwright harness (kept outside the repo)
node qa.js           # Playwright visual/overflow sweep
```

## 3. Test strategy

| Layer | Purpose | Tool |
| --- | --- | --- |
| Unit | Kere Score math, caps and status bands | Jest |
| API integration | Real routes, middleware, database and cookies | Supertest + in-memory MongoDB |
| Browser end-to-end | The actual UI flows a reviewer will demo | Playwright |
| Visual/responsive | Overflow, broken images, hidden reveals, console errors | Playwright screenshots |
| Security negatives | Unauthorized and cross-role attempts | Jest integration tests |

The backend suite creates its own database and reseeds users, lakes, reports and events,
so it does not depend on the development server or seed data. Rate limiters are skipped in
`NODE_ENV=test` so repeated requests do not interfere with assertions.

## 4. Automated backend tests — 32/32 passed

**Result:** 2 suites passed, 32 tests passed, 0 failed. Runtime ≈ 6.6 s.

### 4.1 Public discovery (4)

| # | Test | Result |
| --- | --- | --- |
| 1 | Health endpoint reports a connected database | ✅ |
| 2 | Lake directory returns computed Kere Scores | ✅ |
| 3 | Lake detail includes reports, cleanups and an official | ✅ |
| 4 | Overview stats are public and use real counts | ✅ |

### 4.2 Authentication (7)

| # | Test | Result |
| --- | --- | --- |
| 5 | Registration rejects a weak password | ✅ |
| 6 | Registration creates a citizen and sets a session cookie | ✅ |
| 7 | Duplicate email returns a conflict | ✅ |
| 8 | Wrong password returns 401 without revealing which field failed | ✅ |
| 9 | Session endpoint returns the signed-in citizen | ✅ |
| 10 | Session endpoint returns an empty session for anonymous requests | ✅ |
| 11 | Writes without the verification header are rejected | ✅ |

### 4.3 Report flow and RBAC (12)

| # | Test | Result |
| --- | --- | --- |
| 12 | Report list can filter by lake and omit heavy photos | ✅ |
| 13 | Report validation rejects thin descriptions | ✅ |
| 14 | A citizen can file a report with a full audit trail | ✅ |
| 15 | Report detail includes the photo field and timeline | ✅ |
| 16 | Citizens cannot change a report status | ✅ |
| 17 | Citizens cannot confirm their own report | ✅ |
| 18 | A neighbour can confirm the report once | ✅ |
| 19 | Official queue only contains that official's reports | ✅ |
| 20 | Official can verify, start and resolve a report in order | ✅ |
| 21 | An official cannot touch a lake they do not own | ✅ |
| 22 | Admin analytics and user management are admin-only | ✅ |
| 23 | Admin can promote a citizen to official | ✅ |

### 4.4 Cleanup events (3)

| # | Test | Result |
| --- | --- | --- |
| 24 | Upcoming cleanups are listed | ✅ |
| 25 | A citizen can RSVP and release a spot | ✅ |
| 26 | Official can create a cleanup only for an assigned lake | ✅ |

### 4.5 Kere Score unit tests (6)

| # | Test | Result |
| --- | --- | --- |
| 27 | A lake with no reports is healthy | ✅ |
| 28 | A fresh high-severity report lowers the score but stays healthy | ✅ |
| 29 | Older active reports hurt more than fresh ones | ✅ |
| 30 | Several active reports can push a lake into critical | ✅ |
| 31 | Recent resolutions add a small recovery credit, capped at 10 | ✅ |
| 32 | Rejected reports do not count against the score | ✅ |

### 4.6 Security assertions covered

- Anonymous write attempts are rejected.
- A request without `X-Requested-With: NammaKere` is rejected.
- A citizen cannot change report status.
- A citizen cannot confirm their own report or confirm twice.
- An official cannot act on another official's lake.
- Non-admins cannot read admin analytics or change roles.
- Passwords are never included in API responses.
- Invalid, short and oversized payloads are rejected by Zod.

## 5. Browser end-to-end tests — 12/12 passed

Run against the live development stack (React on 5173, Express on 5001, seeded
in-memory MongoDB). The harness used a fresh browser context per role.

| # | Scenario | Evidence | Result |
| --- | --- | --- | --- |
| 1 | New citizen registers through the public form | Session name and dashboard greeting verified | ✅ |
| 2 | Citizen signs in with the demo account | Dashboard reached | ✅ |
| 3 | Citizen files a report for Agara Lake | Redirect to detail, title and `Open` status verified | ✅ |
| 4 | Citizen confirms a neighbour's report | Button changed from “I have seen this · 2” to “Confirmed · 3” | ✅ |
| 5 | Citizen RSVPs to “Sankey Tank plastic survey” | Button changed to “You're going · leave” | ✅ |
| 6 | Official signs in | Official dashboard loaded with queue | ✅ |
| 7 | Official moves the new report `open → verified → in_progress` | Both public notes stored and rendered | ✅ |
| 8 | Official hosts a cleanup for Agara Lake | New cleanup visible in the hosting tab | ✅ |
| 9 | Admin signs in | Citywide dashboard loaded | ✅ |
| 10 | Admin promotes the new user to official, then back to citizen | Two success toasts and role values verified | ✅ |
| 11 | Admin reassigns Yele Mallappa Shetty Lake to Ravi, then back to Anita | Assignment persisted and restored | ✅ |
| 12 | Public report page shows the official timeline | Verified and BWSSB notes visible without signing in | ✅ |

**Browser console errors:** 0
**Uncaught page errors:** 0

Screenshots: `docs/screenshots/e2e-report-filed.jpg`,
`docs/screenshots/e2e-admin-role.jpg`.

## 6. Visual and responsive QA

Every page was loaded, scrolled to trigger reveal animations, and checked for horizontal
overflow, failed images, invisible reveal elements and console errors.

| Page | Desktop 1440 | Mobile 390 | Notes |
| --- | --- | --- | --- |
| Home | ✅ | ✅ | Hero, stats, lake preview, reports, cleanups, footer |
| Lakes | ✅ | ✅ | Search, filters, sort, 10 cards, empty state |
| Lake detail | ✅ | ✅ | Score gauge, metrics, reports, official card, cleanups |
| Report issue | ✅ | ✅ | Category, lake, severity, photo picker, submit |
| Report detail | ✅ | ✅ | Timeline, confirmation, share, official controls |
| Cleanups | ✅ | ✅ | Upcoming/past tabs, capacity, RSVP |
| Login | ✅ | ✅ | Demo accounts, show/hide password, errors |
| Register | ✅ | ✅ | Validation, password strength, lake illustration |
| Citizen dashboard | ✅ | ✅ | Stats, tabs, empty and populated states |
| Official dashboard | ✅ | ✅ | Queue, lakes, cleanups, modals |
| Admin dashboard | ✅ | ✅ | Charts, assignment table, people table |
| About | ✅ | ✅ | Problem, roles, score, architecture, sprints, team, docs |
| 404 | ✅ | ✅ | Recovery links |

Measured: `scrollWidth === innerWidth` on every desktop and mobile page. No empty images.
No page-level console errors after the anonymous session-probe change.

Visual fixes made during QA:

- Official ID stat card no longer overflows (`OFF-150` instead of a long ward string).
- Removed excess whitespace above the cleanups closing call-to-action.
- Replaced a nested full-page loader in the cleanups list with a compact inline loader.
- Added clouds to the registration illustration to balance the empty sky.
- Made the sticky header near-opaque below 1024 px so content does not ghost through it.

## 7. Manual exploratory checks

| Check | Expected | Result |
| --- | --- | --- |
| Open an unknown URL | Styled 404 with links home and to lakes | ✅ |
| Submit a report with a 7-character title | Inline error, no request sent | ✅ |
| Submit a report with a 19-character description | Inline error, no request sent | ✅ |
| Open dashboard while signed out | Redirect to login with `next` path | ✅ |
| Sign in as citizen and open `/dashboard` | Citizen panel only; no admin controls | ✅ |
| Sign in as official and inspect queue | Only own lakes; other ward absent | ✅ |
| Refresh after login | Session persists through the cookie | ✅ |
| Sign out | Cookie cleared; protected route redirects | ✅ |
| RSVP twice | Second click leaves the cleanup | ✅ |
| Confirm own report | Button disabled with explanatory title | ✅ |
| Search with no match | Helpful empty state, not a blank grid | ✅ |
| Mobile navigation | Menu opens, links navigate, menu closes | ✅ |
| Keyboard tab through login | Visible focus, form submit reachable | ✅ |
| Reduced motion | Reveals and transforms disabled | ✅ |

## 8. Performance observations

- Production client build: **337.94 kB JS / 117.02 kB CSS** (97.66 / 21.22 kB gzip).
- The lake directory computes all scores from one grouped report query.
- List responses omit photo data; the full photo is loaded only on report detail.
- Client-side photos are compressed before upload.
- Serverless Mongo connections are cached across warm invocations.
- Fonts are loaded from Google Fonts with preconnect; no layout-blocking images.
- Full-page screenshots were captured after scroll to ensure reveals completed.

No formal load test was run. The API is read-heavy and the demo dataset is small; a load
test is listed as future work.

### 8.1 Production routing smoke test (7 December 2026)

The static site and serverless routing were checked on the live Vercel alias before the
Atlas database was connected:

| Request | Result |
| --- | --- |
| `GET https://namma-kere.vercel.app/` | `200`, React app shell and hashed assets load |
| `GET /lakes/agara-lake` (direct refresh) | `200`, SPA fallback serves `index.html` |
| `GET /api/lakes/agara-lake` | `200` after the rewrite fix; previously `404` |
| `GET /api/health` | `500` with `MONGODB_URI is not configured for production` — expected until Atlas is wired |

The routing fix is committed in `vercel.json`. The database step is deliberately not
mocked in production; once Atlas is connected, the same smoke test must show
`database: "connected"` and 10 seeded lakes.

A separate concurrency check exercised the production seed path: three simultaneous
`seedDatabase()` calls against an empty in-memory database produced exactly one dataset
(11 users, 10 lakes, 28 reports, 5 events). The winner seeded in 1.7 s; the other two
waited and returned `seed completed by another instance`. The lock lives in the
`seed_locks` collection, so it works across serverless instances, not just within one
Node process.

## 9. Known issues and limitations

| Severity | Item | Impact | Notes |
| --- | --- | --- | --- |
| Low | No email verification or password reset | Demo accounts only | Out of scope for CIA3 |
| Low | Photos stored as compressed data URLs | Large photos rejected above the limit | Keeps deployment dependency-free |
| Low | Rate limits are per serverless instance | Not a global quota | Acceptable for a demo |
| Low | In-memory database locally | Resets on restart | Production uses Atlas |
| Info | Seed reports and users are fictional | Not real complaints | Lake names and wards are real |
| Info | Team names are placeholders | Must be filled before submission | `client/src/data/team.js` |

No open defects were found in the tested flows at the time of this report.

## 10. Conclusion

Namma Kere meets its functional requirements for citizens, officials and admins. Access
control is enforced by the API as well as reflected in the interface. The Kere Score is
deterministic and covered by unit tests. All 32 backend tests and all 12 browser E2E
checks pass, and the visual sweep found no overflow, broken images or console failures.

The project is ready for demonstration. Production deployment requires a MongoDB Atlas
connection string; the exact steps are in [DEPLOYMENT.md](DEPLOYMENT.md).

## 11. Sign-off

| Role | Responsibility | Status |
| --- | --- | --- |
| Tester / Deployer | Test execution and report | ✅ Complete |
| Back-End Developer | API and security tests | ✅ Complete |
| Front-End Developer | Responsive and visual QA | ✅ Complete |
| Scrum Master | Evidence and submission review | ⬜ Pending team names |

---

Tested on 7 December 2026 · Namma Kere · MERN CIA3
