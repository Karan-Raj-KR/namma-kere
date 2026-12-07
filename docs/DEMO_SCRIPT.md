# Namma Kere — Demo Script

A 4–5 minute walkthrough for the CIA3 presentation. Every step maps to a working screen.
The script is written for one presenter, with optional lines for teammates.

> **Recorded backup:** a 92-second captioned walkthrough of the working app is included at
> [`docs/demo/namma-kere-demo.mp4`](demo/namma-kere-demo.mp4). It is silent and captioned,
> so it works without a microphone and can be used if the live demo fails. Replace it with
> your team's narrated recording if you prefer.

---

## 1. Before you record

### Checklist

- [ ] Deployed URL (or `npm run dev`) is working; `/api/health` returns `ok: true`.
- [ ] Database is freshly seeded (10 lakes, 28 reports, 5 cleanups).
- [ ] Three browser windows or profiles are ready:
  - Window A: signed in as **citizen@nammakere.in**
  - Window B: signed in as **official@nammakere.in**
  - Window C: signed in as **admin@nammakere.in**
- [ ] Browser zoom at 100–110%, bookmarks bar hidden, notifications off.
- [ ] Only the demo tabs are open.
- [ ] Screen recording at 1080p, 30 fps, system audio off unless narrating live.
- [ ] Microphone tested; room quiet.
- [ ] A backup video or screenshots are available if the network fails.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Citizen | `citizen@nammakere.in` | `Citizen@123` |
| Official | `official@nammakere.in` | `Official@123` |
| Admin | `admin@nammakere.in` | `Admin@123` |

> The official account owns Bellandur, Varthur, Agara, Madiwala and Yele Mallappa Shetty.
> File the demo report on **Agara Lake** so it lands in that official's queue.

## 2. The 4-minute script

### 0:00–0:25 — Open with the problem

**Screen:** Home page, top.

**Say:**

> “Bengaluru's lakes are surrounded by people, but there is no shared memory when
> something goes wrong. A sewage leak gets reported on a phone call or a WhatsApp group,
> and the next neighbour never sees what happened. Namma Kere means *our lake*. It is a
> citizen-powered lake health platform built with the MERN stack.”

Scroll slowly past the hero and stat band.

### 0:25–1:00 — Show the city and one lake

**Do:** Click **Lakes**. Point at the Kere Score pills and filters. Open **Bellandur Lake**.

**Say:**

> “Every lake has a live Kere Score out of 100. It starts at 100 and drops with active
> reports — high severity and older issues hurt more. Recent resolutions earn a small
> recovery credit. Bellandur is under pressure; Agara is in a better place. The score is
> computed on the server, so it is the same for every visitor.”

Point at the score gauge, the assigned official and the recent reports.

### 1:00–2:00 — Citizen files and confirms

**Screen:** Window A (citizen dashboard). Click **Report an issue**.

**Say:**

> “A citizen can report in under a minute.”

**Do:**

1. Pick **Sewage inflow**.
2. Lake: **Agara Lake**.
3. Landmark: “Southern bund walking track”.
4. Title: “Demo: sewage entering Agara near the walking track”.
5. Description: “Grey water and a strong smell are entering the lake from the drain near
   the southern bund. Visible since this morning.”
6. Severity: **High**.
7. Click **File this report**.

**Say:**

> “The report is public immediately, with the citizen's name and a permanent timeline.
> The assigned official is Anita Gowda. Notice that I cannot confirm my own report — that
> rule is enforced by the API, not just hidden in the interface.”

**Do:** Open another report from the lake, click **I have seen this**, show the count
increase.

**Say:**

> “Neighbours confirm instead of filing duplicates. One issue, one public record.”

**Do:** Go to **Cleanups**, click **Join cleanup** on one card, show the button change.

### 2:00–3:00 — Official acts in public

**Screen:** Window B (official dashboard). Keep the citizen window visible if possible.

**Say:**

> “Anita sees only her own lakes. The queue is sorted by severity.”

**Do:**

1. Find the demo report in the queue (it should be near the top).
2. Click **Update status** → **Verified**.
3. Note: “Verified on site. The inflow is entering from the southern drain.”
4. Submit. Open it again → **In progress**.
5. Note: “BWSSB notified. Temporary bunding placed while the drain is traced upstream.”
6. Submit.

**Say:**

> “Every step requires a public note. Citizens can see who did what and when. An official
> cannot touch another official's lake — the API returns 403 even if the button existed.”

**Do:** Switch to the citizen window and refresh the report. Show the timeline entries.

**Say:**

> “This is the part that is usually missing: the citizen can see the action without
> calling anyone.”

Optional: show **Host cleanup** and publish a cleanup in 10 seconds, then point at the
cleanups tab.

### 3:00–3:45 — Admin governs the city

**Screen:** Window C (admin dashboard).

**Say:**

> “Admins see the citywide picture: resolution rate, average resolution time, reports by
> status and category, and where the city is reporting.”

**Do:** Click **Assignments**. Point at the official column.

**Say:**

> “Every lake has one responsible official. Reassigning a lake transfers its open reports
> automatically. This is how a ward handover works without losing the queue.”

**Do:** Click **People**. Search for a seeded citizen (for example `meera@example.in`).
Change their role to **Lake official**, then back to **Citizen**.

**Say:**

> “Roles are enforced on the server. An admin cannot change their own role, and the last
> admin cannot be demoted. That prevents accidental lockout.”

### 3:45–4:15 — Close with the design and the stack

**Screen:** About page.

**Say:**

> “The interface is an original Bengaluru lake scene — sky, stone bund, and Kari the cat —
> built with React, Express, MongoDB and Node. Authentication uses a JWT in an httpOnly
> cookie, bcrypt password hashing, Zod validation, CSRF protection and rate limits.
> All 32 backend tests and 12 browser end-to-end checks pass.”

End on the home page or the closing call-to-action.

> “Our lakes. Our job.”

## 3. Timing summary

| Segment | Time |
| --- | --- |
| Problem and intro | 25 s |
| Lakes and Kere Score | 35 s |
| Citizen report and confirm | 60 s |
| Official action and public timeline | 60 s |
| Admin analytics and roles | 45 s |
| Design, security and close | 30 s |
| **Total** | **≈ 4 min 15 s** |

## 4. If the demo is live with an audience

### Common questions to expect

| Question | Short answer |
| --- | --- |
| “Is this real data?” | “The lakes and wards are real; the reports and accounts are seeded for the demo.” |
| “Can a citizen fake a report?” | “They can file one, but neighbours confirm and the official verifies. The timeline is public.” |
| “Why a cookie and not localStorage?” | “An httpOnly cookie cannot be read by JavaScript, which reduces XSS token theft.” |
| “What stops an official editing another lake?” | “The API checks ownership on every status change, not just the UI.” |
| “How is the score calculated?” | “Base 100, severity × age penalty, plus a capped recovery credit for recent resolutions.” |

Full answers are in [VIVA_QA.md](VIVA_QA.md).

### If the network fails

1. Switch to the recorded backup video.
2. Or run `npm run dev` locally and use the same accounts.
3. Keep the screenshots in `docs/screenshots/` open in a tab as a last resort.

## 5. Recording settings

| Setting | Recommendation |
| --- | --- |
| Resolution | 1920 × 1080 |
| Frame rate | 30 fps |
| Cursor | Highlight clicks if the recorder supports it |
| Audio | Narrate live if comfortable; otherwise add captions |
| Length | 4–5 minutes |
| Export | MP4 (H.264), under 200 MB if submitting through a portal |
| Upload | Unlisted YouTube or Google Drive link in the README |

After recording, add the link to the README:

```markdown
**Demo video:** https://...
```

## 6. Optional 7-minute version

Add these if the evaluator wants more depth:

1. **Registration** — create a fresh citizen and show the strength meter.
2. **Photo upload** — attach a compressed photo and show it on the detail page.
3. **Cleanup hosting** — publish a cleanup as the official and RSVP from the citizen.
4. **Mobile view** — narrow the window to 390 px and open the menu.
5. **Architecture** — walk through the About page diagram and the Vercel/Atlas setup.

Do not add all of these to the main video; keep the core story under five minutes.

## 7. Narration-only version

If the submission requires a script document:

> Namma Kere is a citizen-powered lake health platform for Bengaluru. Citizens report
> sewage, froth, garbage, encroachment and fish kills. Neighbours confirm the issue, the
> assigned official verifies and acts, and every step is public. Each lake has a Kere
> Score computed from active reports and recent resolutions. Officials publish cleanups,
> and admins assign lakes and manage roles. The app uses React, Express, MongoDB and
> Node.js, with JWT cookies, bcrypt, role-based access control, Zod validation and rate
> limits. It is deployed on Vercel with MongoDB Atlas. Our lakes. Our job.

---

Namma Kere · Demo script · CIA3 2026
