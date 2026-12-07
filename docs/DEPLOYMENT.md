# Namma Kere — Deployment Guide

This guide deploys Namma Kere as **one Vercel project** backed by a free **MongoDB Atlas
M0** cluster. The React client is served statically and `/api/*` is handled by the
Express app through a serverless catch-all function.

Estimated time: 20–30 minutes for a first deployment.

---

## 1. What you need

| Item | Notes |
| --- | --- |
| GitHub account | Repository is public: `Karan-Raj-KR/namma-kere` |
| Vercel account | Free Hobby plan is sufficient |
| MongoDB Atlas account | Free M0 cluster is sufficient |
| Local Node.js 20+ | Only for local production checks and manual seeding |

Current deployment values:

| Item | Value |
| --- | --- |
| GitHub repository | `Karan-Raj-KR/namma-kere` (public) |
| Vercel project | `namma-kere` (`karanrajkr2008-3547s-projects`) |
| Production URL | <https://namma-kere.vercel.app> |
| Deployment source | Every push to `main` |
| Atlas database | `namma_kere` — URI still to be added |
| Vercel env configured | `JWT_SECRET`, `AUTO_SEED=true`, `CLIENT_ORIGIN=https://namma-kere.vercel.app` |
| Routing | `/api/*` to the catch-all function, all other paths to `index.html` |
| Last updated | 7 December 2026 |

### Finish the existing deployment

The code, routing and static site are already live. Only the production database is
outstanding. After creating the Atlas M0 cluster described in §2, run:

```bash
./scripts/finalize-deploy.sh
```

The script prompts for the connection string with hidden input, checks the Atlas
connection and database name, stores `MONGODB_URI` as a sensitive Production variable,
redeploys, and verifies:

- `/api/health` returns `database: "connected"`,
- the seed created 10 lakes,
- `/api/lakes/agara-lake` works as a deep API route,
- the demo admin can log in and `/api/auth/me` returns the `admin` role.

It never prints or writes the URI. To do the same steps manually:

```bash
vercel env add MONGODB_URI production   # paste the Atlas URI, mark it sensitive
vercel --prod
curl https://namma-kere.vercel.app/api/health
```

> **Current state (7 Dec 2026):** the public site and deep links return `200`. The API
> intentionally returns `500 MONGODB_URI is not configured for production` until the
> Atlas URI is added. This guard prevents a production deployment from silently using a
> temporary in-memory database.

## 2. Create the MongoDB Atlas cluster

1. Sign in at <https://cloud.mongodb.com>.
2. **Build a database** → choose **M0 Free**.
3. Provider: AWS. Region: **Mumbai (ap-south-1)** for lower latency from India.
4. Name the cluster, for example `namma-kere`.
5. **Security → Database Access → Add New Database User**
   - Authentication: password.
   - Username: `namma_kere_app`.
   - Password: use **Autogenerate Secure Password** and save it somewhere safe.
   - Database role: **Read and write to any database** (or `readWrite` on `namma_kere`).
6. **Security → Network Access → Add IP Address**
   - Choose **Allow access from anywhere** (`0.0.0.0/0`).
   - Vercel functions do not have fixed outbound IPs on the free plan. Restricting IPs
     would require a Vercel static-IP add-on, which is out of scope here.
7. **Database → Connect → Drivers → Node.js**
   - Copy the `mongodb+srv://...` connection string.
   - Replace `<password>` with the database user's password.
   - Insert the database name before the query string:

```text
mongodb+srv://namma_kere_app:YOUR_PASSWORD@namma-kere.xxxxx.mongodb.net/namma_kere?retryWrites=true&w=majority
```

If the password contains `@`, `:`, `/` or `?`, URL-encode it first. A simpler option is
to use an alphanumeric password.

> **Never commit this URI.** `.env` is ignored by git; production values belong in
> Vercel's environment variables.

## 3. Configure Vercel

### Option A — dashboard (recommended for the first deploy)

1. Go to <https://vercel.com/new>.
2. Import the GitHub repository `Karan-Raj-KR/namma-kere`.
3. Framework preset: **Vite**. The repository's `vercel.json` already sets:
   - install command: `npm install`
   - build command: `npm run build --workspace client`
   - output directory: `client/dist`
   - the catch-all function with a 60-second maximum duration, so the first seed run
     (bcrypt hashes plus inserts) cannot be cut off by the default timeout
   - rewrites: `/api/(.*)` to `api/[...all].js`, and all non-API paths to `index.html`
     so React Router deep links work on a refresh.
4. Add the environment variables below for **Production** (and Preview if desired).
5. Click **Deploy**.

| Variable | Value | Required |
| --- | --- | --- |
| `MONGODB_URI` | Atlas SRV string including `/namma_kere` | Yes |
| `JWT_SECRET` | 64+ random characters | Yes |
| `CLIENT_ORIGIN` | `https://<your-project>.vercel.app` | Yes |
| `AUTO_SEED` | `true` | Yes for the first deploy |
| `NODE_ENV` | `production` | Set automatically by Vercel; do not override |
| `VITE_API_URL` | Leave empty | No |

Generate a secret locally:

```bash
openssl rand -hex 32
```

`CLIENT_ORIGIN` is used by the credentialed CORS allow-list. It must match the exact
browser origin, including `https://` and no trailing slash. If you use a custom domain,
add it as a second comma-separated value:

```text
https://namma-kere.vercel.app,https://nammakere.example.in
```

### Option B — Vercel CLI

```bash
npm install -g vercel
vercel login
cd "path/to/namma-kere"
vercel link                 # create/link the namma-kere project

vercel env add MONGODB_URI production
vercel env add JWT_SECRET production
vercel env add CLIENT_ORIGIN production
vercel env add AUTO_SEED production

vercel --prod
```

For an already-linked project, the fastest path is `./scripts/finalize-deploy.sh`, which
adds only `MONGODB_URI` and runs the verification for you. Use the commands above when
you need to set every variable from scratch.

If the project URL is not known yet, deploy once, note the URL, then set
`CLIENT_ORIGIN` and redeploy:

```bash
vercel env rm CLIENT_ORIGIN production
vercel env add CLIENT_ORIGIN production
vercel --prod
```

## 4. First-run seeding

The app seeds only when the database has **no users**.

- `AUTO_SEED=true` makes the first API request run `ensureSeed()`.
- The seed creates 10 lakes, 11 users, 28 reports and 5 cleanups.
- Subsequent requests detect existing users and skip seeding.
- A database-level lock in the `seed_locks` collection prevents two cold instances from
  seeding at the same time; a crashed lock is taken over after two minutes.

To verify, open:

```text
https://<your-project>.vercel.app/api/health
```

Expected:

```json
{
  "ok": true,
  "service": "namma-kere-api",
  "database": "connected"
}
```

Then open the site and sign in with a demo account.

### Manual reseeding

Use this only for a demo database — it **deletes** all users, lakes, reports and events
before inserting fresh seed data.

```bash
MONGODB_URI="mongodb+srv://..." npm run seed --workspace server
```

Locally, the script can also run without `MONGODB_URI`, but the in-memory database is
discarded immediately and the command only verifies that seeding works.

## 5. Verify the deployment

Run through this checklist:

| Check | Expected |
| --- | --- |
| `GET /api/health` | `200`, `database: "connected"` |
| Home page | Hero, city stats, lake cards, no console errors |
| `/lakes` | 10 seeded lakes with scores |
| `/lakes/agara-lake` refreshed directly | `200`; React Router renders the lake, not a 404 |
| `GET /api/lakes/agara-lake` | `200` JSON; not the SPA HTML |
| `/lakes/bellandur-lake` | Detail, reports and cleanups load |
| Citizen login | `citizen@nammakere.in` / `Citizen@123` reaches dashboard |
| Official login | Queue loads; status modal opens |
| Admin login | Analytics, assignments and people tabs load |
| File a report | New report appears with `Open` status |
| Official update | Public note appears on the report page |
| RSVP | Button switches to “You're going · leave” |
| Browser cookie | `nk_token` is `HttpOnly`, `Secure`, `SameSite=Lax` |
| Mobile 390 px | No horizontal scroll, nav opens and closes |

The cookie can be inspected in DevTools → Application → Cookies. JavaScript must not be
able to read it.

## 6. Local production test (optional, before deploying)

This runs the real Express server against Atlas and serves the built client from one
port, which is the closest local approximation of Vercel.

```bash
cp .env.example .env
```

Fill in:

```dotenv
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
CLIENT_ORIGIN=http://localhost:5001
AUTO_SEED=true
```

Then:

```bash
npm run build
npm start
```

Open <http://localhost:5001>. Because `CLIENT_ORIGIN` is `http://localhost:5001` and the
client and API share that origin, credentialed requests work. Do not use
`http://localhost:5173` for this mode.

> Local production mode uses `secure` cookies. Browsers treat `http://localhost` as a
> secure context, so login still works. If you test on a LAN IP over plain HTTP, the
> cookie will not be stored.

## 7. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `503` from `/api/health` | `MONGODB_URI` missing or Atlas unreachable | Check the Vercel env var, Atlas network access and database user password |
| `MONGODB_URI is not configured for production` in logs | Env var not set for the Production environment | Add it, then redeploy |
| `JWT_SECRET must be configured in production` | Secret missing | Add a long random `JWT_SECRET` |
| Login succeeds but the UI stays signed out | CORS blocked or cookie rejected | `CLIENT_ORIGIN` must exactly match the site origin; check the browser console |
| `Origin not allowed by CORS` | Preview URL or custom domain missing from the allow-list | Add every origin, comma separated |
| First load is slow, then fine | Atlas cold start / serverless cold start | Expected on free tiers; retry once |
| `/api/*` returns the SPA HTML | Function not deployed or route conflict | Confirm `api/[...all].js` exists and `vercel.json` is committed |
| A deep link like `/lakes/agara-lake` returns 404 | SPA rewrite missing from the deployed build | Commit `vercel.json`, redeploy, then hard-refresh |
| A deep API path like `/api/lakes/agara-lake` returns 404 | API rewrite missing or an older deployment is live | Check `vercel alias ls`, promote the latest deployment |
| Seeded data missing | `AUTO_SEED` false or database not empty | Set `AUTO_SEED=true`; use the manual seed only on an empty demo DB |
| Login fails only in production | Cookie `secure` over HTTP | Always use the HTTPS Vercel URL |
| Atlas auth error | Password special characters not encoded | URL-encode the password or reset it to alphanumeric |

### Useful commands

```bash
vercel logs <deployment-url>
vercel env ls
vercel --prod
./scripts/finalize-deploy.sh    # add Atlas URI and verify end to end
```

On Atlas, check **Database → Metrics** and **Alerts** for connection spikes or auth
failures.

## 8. Security checklist after deployment

- [ ] `JWT_SECRET` is unique and at least 64 characters.
- [ ] `MONGODB_URI` is stored only in Vercel, never in git.
- [ ] Atlas user has the least privilege needed (`readWrite` on `namma_kere`).
- [ ] `CLIENT_ORIGIN` lists only real origins.
- [ ] `AUTO_SEED` may be set to `false` after the demo data is in place.
- [ ] HTTPS is enforced by Vercel; HSTS is set by Helmet.
- [ ] Demo passwords are changed or the demo accounts are removed for a real launch.
- [ ] Photo upload limits are acceptable for the deployment plan.
- [ ] Vercel deployment protection is understood (preview URLs may require login).

## 9. Updating the deployment

Every push to `main` triggers a production deployment by default.

```bash
git add .
git commit -m "Describe the change"
git push origin main
```

To promote a preview manually:

```bash
vercel --prod
```

## 10. Rollback

- **Vercel dashboard:** Deployments → choose the last known-good deployment → **Promote
  to Production**.
- **CLI:** `vercel rollback`.
- Database changes are not automatically rolled back. The seed script is destructive;
  take an Atlas backup or export before reseeding.

## 11. Custom domain (optional)

1. Vercel → Project → Settings → Domains → Add.
2. Add the DNS records Vercel shows at your registrar.
3. Add the custom origin to `CLIENT_ORIGIN`.
4. Redeploy and verify login on the new domain.

## 12. Post-deployment record

Record of the current production deployment:

| Item | Value |
| --- | --- |
| Production URL | <https://namma-kere.vercel.app> |
| Deployment source | `main`, deployed automatically from GitHub |
| Static site | `200` at `/`; assets served from `/assets/` |
| SPA deep links | `/lakes/agara-lake` returns `200` |
| API deep links | Rewritten to `api/[...all].js`; verified with `curl` |
| Deployment protection | Production alias is public; preview URLs require Vercel login |
| Atlas cluster / region | _pending — create the M0 cluster, then run `scripts/finalize-deploy.sh`_ |
| Seeded on | _pending first API request after Atlas is connected_ |
| Verified by | Local checks + `curl`; final live verification pending Atlas |
| Date | 7 December 2026 |

---

Namma Kere · Our lakes. Our job.
