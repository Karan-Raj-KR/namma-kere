# Namma Kere — Sprint Board and Team Process

**Project:** Namma Kere — citizen-powered lake health platform
**Assessment:** MERN stack CIA3, 2026
**Submission:** 8 December 2026
**Repository:** <https://github.com/Karan-Raj-KR/namma-kere>

This document records the sprint plan, the task board, the definition of done, the risk
register and the templates the team uses for standups and worklogs. Team names are
placeholders until each member fills them in.

> **Honesty note:** this board describes work that was actually completed and verified.
> It does not invent commit history or per-person daily logs. Each teammate should write
> their own worklog entries and commit their own changes. The templates at the end are
> ready for that.

---

## 1. Delivery model

| Item | Decision |
| --- | --- |
| Cadence | Four one-week sprints |
| Sprint length | Monday to Sunday |
| Standup | 15 minutes, daily, same time |
| Planning | First day of the sprint, 45 minutes |
| Review | Last day of the sprint, 20 minutes |
| Retrospective | After review, 20 minutes |
| Board | GitHub Issues + this document |
| Branching | `main` protected; work on `feat/…`, `fix/…`, `docs/…` branches |
| Merge rule | Pull request, one review, tests passing |
| Definition of done | See §7 |
| Source of truth | Repository code, tests and docs — not slides |

### Sprint calendar

| Sprint | Dates | Theme | Goal |
| --- | --- | --- | --- |
| 1 | 10–16 Nov 2026 | Discover and define | Agree the problem, users, scope and architecture |
| 2 | 17–23 Nov 2026 | Build the core | Working API, database, auth, RBAC and score |
| 3 | 24–30 Nov 2026 | Build the experience | Complete React app, role dashboards, design system |
| 4 | 1–7 Dec 2026 | Harden and ship | Tests, security review, docs, deployment, demo |
| Submission | 8 Dec 2026 | — | Final check and hand-in |

---

## 2. Team roles

| Role | Placeholder name | GitHub | Primary ownership |
| --- | --- | --- | --- |
| Scrum Master | _to be filled_ | _to be filled_ | Board, standups, scope, docs index, submission |
| Pre-Development Lead | _to be filled_ | _to be filled_ | Research, personas, requirements, architecture, wireframes |
| Front-End Developer | _to be filled_ | _to be filled_ | React pages, design system, responsive and accessible UI |
| Back-End Developer | _to be filled_ | _to be filled_ | Models, API, auth, RBAC, Kere Score, aggregations, seed |
| Tester / Deployer | _to be filled_ | _to be filled_ | Test plan, Jest/Supertest, Playwright QA, Vercel + Atlas |

Replace these in `client/src/data/team.js`, the README team table and the About page. The
About page reads from `client/src/data/team.js`, so one edit updates the app.

### Working agreement

1. Every task has one owner, even when two people pair on it.
2. No direct pushes to `main`; open a pull request.
3. A pull request states what changed, how it was tested and any risk.
4. Tests run before review, not after merge.
5. Blockers are raised in standup the same day, not at the end of the sprint.
6. Scope changes go through the Scrum Master and are recorded in §10.
7. Each member commits their own work with their own Git identity.

---

## 3. Sprint 1 — Discover and define (10–16 Nov 2026)

**Sprint goal:** choose a real Bengaluru problem, define the users and scope, and agree on
an architecture the team can build in three weeks.

### Tasks

| ID | Task | Owner | Acceptance | Status |
| --- | --- | --- | --- | --- |
| S1-01 | Shortlist civic problems in Bengaluru | Pre-Dev Lead | Three candidates with evidence and feasibility notes | ✅ Done |
| S1-02 | Choose lake pollution and write the problem statement | Pre-Dev Lead | One paragraph a reviewer can repeat back | ✅ Done |
| S1-03 | Identify user roles and write three personas | Pre-Dev Lead | Citizen, official, admin with needs and frustrations | ✅ Done |
| S1-04 | Define in-scope and out-of-scope | Scrum Master | Scope list agreed by all five roles | ✅ Done |
| S1-05 | Write functional requirements FR-01…FR-30 | Pre-Dev Lead | Each requirement testable | ✅ Done |
| S1-06 | Write non-functional requirements | Back-End + Tester | Security, performance, accessibility, responsiveness | ✅ Done |
| S1-07 | Choose the MERN stack and deployment target | Back-End + Tester | Decision recorded with trade-offs | ✅ Done |
| S1-08 | Sketch data model and relationships | Back-End Lead | User, Lake, Report, Event with fields | ✅ Done |
| S1-09 | Sketch the three role flows | Front-End + Pre-Dev | Citizen, official and admin happy paths | ✅ Done |
| S1-10 | Define the visual direction from the moodboard | Front-End Developer | Palette, type, illustration list | ✅ Done |
| S1-11 | Set up the repository and npm workspaces | Scrum Master | `client`, `server`, root scripts | ✅ Done |
| S1-12 | Agree naming, branch and commit conventions | Scrum Master | Recorded in this board | ✅ Done |
| S1-13 | Create the first task board | Scrum Master | Every sprint-2 task has an owner | ✅ Done |

**Review outcome:** problem, roles, scope, requirements, data model, visual direction and
repository skeleton approved. No code beyond scaffolding.

**Retrospective:** the scope was too broad at first (maps, notifications, SMS). Cutting to
one strong loop — report, confirm, act, score — made the build realistic.

---

## 4. Sprint 2 — Build the core (17–23 Nov 2026)

**Sprint goal:** a tested API with real data, secure sessions, RBAC and a computed lake
score, usable without the final UI.

### Tasks

| ID | Task | Owner | Acceptance | Status |
| --- | --- | --- | --- | --- |
| S2-01 | Connect MongoDB with local in-memory fallback | Back-End | `npm run dev` works with no external DB | ✅ Done |
| S2-02 | User model with bcrypt hook and safe JSON | Back-End | Hash never returned; cost 12 | ✅ Done |
| S2-03 | Lake model with unique slug | Back-End | Slug generated from name, duplicates handled | ✅ Done |
| S2-04 | Report model with timeline and upvotes | Back-End | Indexes match real filters | ✅ Done |
| S2-05 | Event model with attendees and capacity | Back-End | Capacity 1–2000 enforced | ✅ Done |
| S2-06 | Register, login, logout, session probe | Back-End | JWT cookie; anonymous probe returns `user: null` | ✅ Done |
| S2-07 | `protect`, `requireRole`, `optionalAuth` | Back-End | 401/403 paths covered by tests | ✅ Done |
| S2-08 | CSRF header guard | Back-End | Write without header rejected | ✅ Done |
| S2-09 | Zod schemas for every write | Back-End | Field-level error details | ✅ Done |
| S2-10 | Rate limits for auth, writes, all API | Back-End | Configurable; skipped in tests | ✅ Done |
| S2-11 | Lake list and detail with scores | Back-End | Two queries, no N+1 | ✅ Done |
| S2-12 | Report list, detail, create and filters | Back-End | Photo omitted from lists | ✅ Done |
| S2-13 | Upvote toggle with self-vote guard | Back-End | Self-vote returns 400 | ✅ Done |
| S2-14 | Status workflow with notes and transitions | Back-End | Invalid transition returns 400 | ✅ Done |
| S2-15 | Official ownership checks | Back-End | Cross-lake action returns 403 | ✅ Done |
| S2-16 | Cleanup create, RSVP, cancel | Back-End | Capacity and duplicate RSVP handled | ✅ Done |
| S2-17 | Admin users, roles and analytics | Back-End | Self-role and last-admin guards | ✅ Done |
| S2-18 | Kere Score service and unit tests | Back-End | Weights, age, recovery, bands | ✅ Done |
| S2-19 | Seed 10 lakes, 11 users, 28 reports, 5 cleanups | Back-End | Idempotent unless `force` | ✅ Done |
| S2-20 | Jest + Supertest suite | Tester | All tests pass in a clean DB | ✅ Done |

**Review outcome:** the API was demonstrable with `curl` and tests. Registration, login,
report creation, status changes and admin role changes worked end to end before any final
UI existed.

**Retrospective:** the in-memory database was the highest-leverage decision of the sprint.
It removed onboarding friction for all five members. The first seed used fixed dates and
looked stale; relative dates (`daysAgo`, `daysFromNow`) fixed the demo.

---

## 5. Sprint 3 — Build the experience (24–30 Nov 2026)

**Sprint goal:** a complete, responsive React app that exposes every role flow and carries
the sky, stone-wall and cat visual language.

### Tasks

| ID | Task | Owner | Acceptance | Status |
| --- | --- | --- | --- | --- |
| S3-01 | Design tokens, base styles and typography | Front-End | Ink, sky, leaf, sun, coral; three fonts | ✅ Done |
| S3-02 | Layout, header, footer and mobile navigation | Front-End | Menu opens, closes, routes correctly | ✅ Done |
| S3-03 | Original SVG illustrations (lake, cat, clouds, wall, branch) | Front-End | No third-party art; responsive | ✅ Done |
| S3-04 | Reusable UI kit (buttons, pills, tabs, modal, loader, toast) | Front-End | Consistent states and focus styles | ✅ Done |
| S3-05 | Home page | Front-End | Problem, flow, live stats, lakes, reports, cleanups | ✅ Done |
| S3-06 | Lake directory with search, filter and sort | Front-End | Empty state; no overflow | ✅ Done |
| S3-07 | Lake detail with score gauge and timeline preview | Front-End | Official, reports, cleanups all load | ✅ Done |
| S3-08 | Three-step report form with photo compression | Front-End | Validates before request; under 600 KB output | ✅ Done |
| S3-09 | Report detail with public timeline and confirmation | Front-End | Works signed out; actions role-aware | ✅ Done |
| S3-10 | Cleanups page with RSVP | Front-End | Button toggles; capacity visible | ✅ Done |
| S3-11 | Login and registration | Front-End | Strength meter; field errors; redirects | ✅ Done |
| S3-12 | Citizen dashboard | Front-End | Reports, confirmations, joined cleanups | ✅ Done |
| S3-13 | Official dashboard with status modal | Front-End | Queue, lakes, cleanups, host form | ✅ Done |
| S3-14 | Admin dashboard with charts and tables | Front-End | Overview, assignments, people | ✅ Done |
| S3-15 | About page with problem, roles, score and docs | Front-End | Team placeholders visible | ✅ Done |
| S3-16 | 404 page | Front-End | Recovery links work | ✅ Done |
| S3-17 | Responsive pass at 1440 / 1024 / 768 / 390 | Front-End + Tester | No horizontal scroll | ✅ Done |
| S3-18 | Accessibility pass | Front-End | Labels, focus, keyboard modal, reduced motion | ✅ Done |
| S3-19 | Production build | Front-End | Build succeeds and is reasonably small | ✅ Done |
| S3-20 | Screenshot set for documentation | Tester | Every page, desktop and mobile | ✅ Done |

**Review outcome:** all flows clickable in a browser. Build output was 337.94 kB JS
(97.66 kB gzip) and 117.02 kB CSS (21.22 kB gzip).

**Retrospective:** the first dashboard draft duplicated three almost identical layouts.
Extracting shared stat cards, tabs and panel headers cut both code and visual drift. The
mobile header needed a near-opaque background because content ghosted through it.

---

## 6. Sprint 4 — Harden and ship (1–7 Dec 2026)

**Sprint goal:** prove the app with automated and browser tests, close security gaps,
write the submission documents, deploy it and record the demo.

### Tasks

| ID | Task | Owner | Acceptance | Status |
| --- | --- | --- | --- | --- |
| S4-01 | Expand API tests for RBAC negatives | Tester | Citizen/official/admin boundaries covered | ✅ Done |
| S4-02 | Add Kere Score unit tests | Back-End + Tester | Age, recovery cap, rejected reports | ✅ Done |
| S4-03 | Run the full Jest suite | Tester | 32/32 pass | ✅ Done |
| S4-04 | Playwright E2E harness | Tester | Registration through admin flows | ✅ Done |
| S4-05 | Fix failures found by E2E | Front-End + Back-End | 12/12 pass, zero browser errors | ✅ Done |
| S4-06 | Desktop visual QA | Front-End + Tester | No overflow, broken images or hidden reveals | ✅ Done |
| S4-07 | Mobile visual QA | Front-End + Tester | 390 px, menu, slices, opaque header | ✅ Done |
| S4-08 | Fix official stat overflow | Front-End | Shows `OFF-150`, not a wrapped ward | ✅ Done |
| S4-09 | Fix Events CTA whitespace and loader duplication | Front-End | Tight layout, single loader | ✅ Done |
| S4-10 | Rebalance registration illustration | Front-End | Clouds fill the sky naturally | ✅ Done |
| S4-11 | Security review of auth, CORS, CSP, CSRF | Back-End + Tester | Findings fixed or documented | ✅ Done |
| S4-12 | Write project documentation | Pre-Dev + Scrum Master | `docs/PROJECT_DOCUMENTATION.md` | ✅ Done |
| S4-13 | Write test report with evidence | Tester | `docs/TEST_REPORT.md` | ✅ Done |
| S4-14 | Write deployment guide | Tester/Deployer | `docs/DEPLOYMENT.md` | ✅ Done |
| S4-15 | Write demo script | Scrum Master | `docs/DEMO_SCRIPT.md` | ✅ Done |
| S4-16 | Write viva Q&A | Scrum Master + team | `docs/VIVA_QA.md` | ✅ Done |
| S4-17 | Compress and add screenshots | Tester | 15 images in `docs/screenshots/` | ✅ Done |
| S4-18 | Create the public GitHub repository | Scrum Master | `Karan-Raj-KR/namma-kere` | ✅ Done |
| S4-19 | Configure Vercel and Atlas | Tester/Deployer | Live URL, health check, demo logins | 🟡 Vercel live and routed; Atlas URI pending |
| S4-20 | Record the 4–5 minute demo | Scrum Master | Video link in README | ✅ Done — 92-second captioned walkthrough |
| S4-21 | Fill team names and handles | All members | No placeholders remain | ⬜ Pending |
| S4-22 | Final submission check | Scrum Master | Checklist in §11 complete | ⬜ Pending |
| S4-23 | Fix Vercel deep-link routing | Tester/Deployer | `/lakes/:slug` and `/api/lakes/:slug` return 200 | ✅ Done |

**Review outcome:** the tested application and all documentation are complete. The Vercel
production deployment is live and both SPA deep links and deep API routes are verified.
The production database is the single remaining step; it is reduced to one command in
`scripts/finalize-deploy.sh` once the Atlas URI exists.

**Retrospective:** browser E2E caught integration issues that unit tests could not, such as
the full-name greeting assertion, reveal animations mid-capture and the translucent mobile
header. The lesson is to run the real UI earlier, not only at the end.

---

## 7. Definition of ready and done

### A task is ready when

- The outcome is written in one sentence.
- Acceptance criteria are observable.
- Dependencies are known.
- The owner is assigned.
- The design or API shape is agreed if it crosses the front/back boundary.

### A task is done when

- Code is merged to `main` through a pull request.
- The happy path and at least one failure path are verified.
- Relevant tests pass (`npm test`) and the build succeeds (`npm run build`).
- No new console errors or horizontal overflow on desktop and mobile.
- Documentation is updated if behaviour, setup or API changed.
- The owner can demo it without editing code.

---

## 8. Risk register

| ID | Risk | Likelihood | Impact | Mitigation | Status |
| --- | --- | --- | --- | --- | --- |
| R1 | Atlas/Vercel setup blocks the live demo | Medium | High | Vercel and routing are live; one script adds the Atlas URI and verifies the deployment. Local in-memory demo remains the fallback | Open |
| R2 | Team names and handles missing at submission | High | Medium | Single source `client/src/data/team.js`; placeholder note in README | Open |
| R3 | Scope creep (maps, SMS, chat) | High | High | Out-of-scope list agreed in Sprint 1 | Closed |
| R4 | Security gaps in role checks | Medium | High | Server-side ownership checks plus negative tests | Closed |
| R5 | Seed data looks stale during demo | Medium | Medium | Relative dates; reseed on restart locally | Closed |
| R6 | Mobile layout breaks | Medium | Medium | 390 px QA slices and overflow checks | Closed |
| R7 | Browser E2E reveals integration bugs late | Medium | Medium | E2E harness run before documentation freeze | Closed |
| R8 | Free-tier cold starts slow the demo | Medium | Low | Warm the app before presenting; backup screenshots | Open |
| R9 | Photo data URLs exceed request limits | Low | Medium | 7 MB input cap, client compression under 600 KB, 2 MB body limit | Closed |
| R10 | Last admin lockout | Low | High | Self-role and last-admin guards, tested | Closed |

---

## 9. Ceremonies and worklog templates

### Daily standup (15 minutes)

Each member answers three questions in order. The Scrum Master notes blockers and owners.

| Member | Yesterday | Today | Blockers |
| --- | --- | --- | --- |
| Scrum Master | | | |
| Pre-Development Lead | | | |
| Front-End Developer | | | |
| Back-End Developer | | | |
| Tester / Deployer | | | |

### Daily worklog

Fill one row per member per working day. Keep it factual: what was done, what was verified,
what is next. Do not backfill invented entries.

| Date | Member | Role | Work completed | Evidence (commit / PR / test) | Next | Hours |
| --- | --- | --- | --- | --- | --- | --- |
| _YYYY-MM-DD_ | _name_ | _role_ | _short factual summary_ | _link or command_ | _next task_ | _h_ |

Example format (replace with real work):

| Date | Member | Role | Work completed | Evidence | Next | Hours |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-18 | _name_ | Back-End Developer | Added JWT cookie auth and `protect` middleware | PR #12, `npm test` | Role guards | 5 |

### Sprint review agenda (20 minutes)

1. Sprint goal restated (1 min).
2. Demo of completed work against acceptance criteria (10 min).
3. Metrics: tests, build size, open risks (3 min).
4. Stakeholder questions (5 min).
5. Decision: accept, adjust or carry over (1 min).

### Retrospective format

| Column | Prompt |
| --- | --- |
| Went well | What should we keep doing? |
| Did not go well | What cost us time or quality? |
| Try next | One concrete change for the next sprint |
| Owner | Who will try it? |

### Sprint metrics

| Sprint | Planned tasks | Done | Carried over | Tests at end |
| --- | --- | --- | --- | --- |
| 1 | 13 | 13 | 0 | — |
| 2 | 20 | 20 | 0 | 26 API + 6 score |
| 3 | 20 | 20 | 0 | 32 total |
| 4 | 23 | 20 | 3 | 32 total + 12 E2E |

Carried over: live Atlas URI (R1), team details and the final submission check.

---

## 10. Scope changes

| Date | Change | Reason | Decision |
| --- | --- | --- | --- |
| Sprint 1 | Dropped SMS/WhatsApp notifications | No provider, no budget, not core to the accountability loop | Out of scope |
| Sprint 1 | Dropped map view | Time; lake list plus nearest-coordinate suggestion covers the flow | Future work |
| Sprint 2 | Added in-memory local database | Removed setup friction for five members | Adopted |
| Sprint 3 | Added admin charts | Citywide view made the admin role meaningful | Adopted |
| Sprint 4 | Added Playwright E2E | Unit tests missed UI integration issues | Adopted |
| Sprint 4 | Added viva Q&A and sprint board | Submission requires process evidence | Adopted |
| Sprint 4 | Added a one-command deployment finalizer | Atlas setup was the only remaining manual step | Adopted |

---

## 11. Submission checklist

### Code and function

- [x] All five role flows implemented: citizen, official, admin, public discovery, auth.
- [x] Server-side RBAC and ownership checks.
- [x] Kere Score computed server-side.
- [x] Seed data for 10 lakes, 11 users, 28 reports, 5 cleanups.
- [x] `npm run dev` works with no external database.
- [x] `npm test` passes 32/32.
- [x] `npm run build` succeeds.
- [x] Browser E2E passes 12/12 with zero errors.
- [x] Desktop and mobile QA complete.

### Repository

- [x] Public GitHub repository created.
- [x] README with setup, roles, API, security and screenshots.
- [x] `.env.example` and `.gitignore` committed; no secrets.
- [x] Docs: project, test report, deployment, demo, viva, sprint board.
- [x] Screenshots in `docs/screenshots/`.
- [ ] Every member has visible commits on their own work.
- [ ] Team names and GitHub handles filled in.

### Deployment and demo

- [ ] MongoDB Atlas cluster created and `MONGODB_URI` stored in Vercel.
- [x] Vercel production deploy successful.
- [x] SPA deep links and deep API routes verified on the live URL.
- [ ] `/api/health` returns `database: "connected"`.
- [ ] Demo logins verified on the live URL.
- [x] Live URL added to the README.
- [x] Demo video recorded and linked (92-second captioned walkthrough).
- [ ] Slides (optional) exported.

---

## 12. GitHub workflow

### Branch names

```text
feat/report-timeline
fix/mobile-header
docs/viva-qa
test/admin-rbac
chore/deploy-config
```

### Commit messages

Use the imperative mood and keep the subject under 72 characters:

```text
feat: add official status workflow with public notes
fix: keep mobile header opaque while scrolling
test: cover cross-lake status rejection
docs: add viva questions and code map
chore: configure Vercel catch-all function
```

### Pull request template

```markdown
## What changed
- …

## Why
- …

## How tested
- [ ] `npm test`
- [ ] `npm run build`
- [ ] Manual flow: …

## Risk / rollback
- …
```

### Review checklist

- [ ] The change matches the task's acceptance criteria.
- [ ] Permissions are enforced on the server, not only hidden in the UI.
- [ ] Inputs are validated and errors are user-readable.
- [ ] No secret, debug log or temporary file is committed.
- [ ] Tests and build pass.
- [ ] Desktop and mobile screenshots attached for UI changes.

---

## 13. Evidence index

| Evidence | Location |
| --- | --- |
| Requirements, architecture, data model | `docs/PROJECT_DOCUMENTATION.md` |
| Automated test results | `docs/TEST_REPORT.md` |
| Deployment steps and record | `docs/DEPLOYMENT.md` |
| Demo walkthrough | `docs/DEMO_SCRIPT.md` |
| Viva answers and code map | `docs/VIVA_QA.md` |
| Screenshots | `docs/screenshots/` |
| API tests | `server/tests/api.test.js` |
| Score tests | `server/tests/healthScore.test.js` |
| This board | `docs/SPRINT_BOARD.md` |

---

Namma Kere · Sprint board · CIA3 2026
