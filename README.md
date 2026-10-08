# J-Ease · Jobs Made Easy

J-Ease is a local skill and service exchange for Tamil Nadu, with neighbourhood-level detail for Coimbatore and Chennai. Students and neighbours list what they can teach, fix or build. People who need help get a ranked list of matches, and each match comes with the reasons behind its rank. Built for **HACKNOVA 2026, problem HN-WEB-02: Intelligent Local Skill & Service Exchange Platform**.

> Create profile → Search / request → Match → Accept → Complete → Rate

## What it does

| Problem statement asks for | Where it is in J-Ease |
| --- | --- |
| User profile, skills, location, availability | 4-step profile setup: area picker plus click-on-map, travel radius, skills with level and rate, weekly free-time grid |
| Skill search | Typo-tolerant search ("gitar" finds Guitar, "fan repair" finds Electrical Repair) with filters for distance, day, rate, rating and verification. List and map views |
| Intelligent matching | Explainable 0–100 score from six factors, with a per-factor breakdown on every match |
| Request → acceptance → completion | Invite up to 3 providers. The provider accepts and marks the work done, then the seeker confirms. Providers can also offer to help |
| Rating / reputation | Two-way reviews with tags, plus a Bayesian trust score that updates immediately |
| Recommendation engine | "Requests you'd be great for" for providers, "People who booked X also booked Y" for seekers, and trending skills nearby |
| Location-based matching | Distance decay, each provider's travel radius, and Leaflet/OpenStreetMap maps |
| Availability matching | Minute-level overlap between the requested slot and each provider's weekly availability |
| Skill verification | 5-question quizzes (random draw, graded on the server, 60 s retry cooldown) plus endorsements from clients after completed jobs |
| Trust and safety | Every action is checked against a tested state machine on the server. Chat is private to the two people on an accepted job. Live notifications |

## How the intelligence works

### Match score (`src/lib/matching.ts`)
Each provider is scored against a request on six components, each between 0 and 1:

| Component | How it's calculated | Weight (normal / urgent) |
| --- | --- | --- |
| Skill fit | Exact or related skill (1 or 0.55) × level factor, plus keyword overlap with their description | 30% / 25% |
| Distance | `exp(-km / 6)`. Ignored for online sessions | 20% / 25% |
| Free at that time | Minutes of overlap ÷ session length (or weekly free hours if no time was picked) | 20% / 30% |
| Trust score | Trust ÷ 100 | 20% / 15% |
| Verification | Quiz + endorsements tier (0 to 1) | 5% / 2.5% |
| Price | 1 if within budget, scaled down when over | 5% / 2.5% |

People outside their own travel radius, or with the wrong session type, are excluded. Newcomers with fewer than 3 reviews get a **+4 boost** so new talent gets seen. Every result comes with readable reasons such as "800 m away", "Free Saturday 10 am–11 am" or "₹100 over budget".

### Trust score (`src/lib/reputation.ts`)
`trust = 100 × (0.55·rating + 0.20·completion + 0.15·verified skills + 0.10·experience)`

The rating part is a **Bayesian average** that starts from 3.8★ as if there were 5 reviews already. That way one 5★ review can't outrank 21 reviews averaging 4.8★. Profiles show the full breakdown.

### Recommendations (`src/lib/recommend.ts`)
- **For providers:** open requests scored with the same engine, from the provider's side.
- **For seekers:** item-to-item co-occurrence over completed bookings ("5 people who booked Resume Review also booked Guitar"), followed by the best nearby providers for each suggestion.
- **Trending:** the most-requested skills within 5 km in the last 30 days.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env        # then set SESSION_SECRET to a long random string
npm run db:setup            # creates the SQLite database and loads demo data
npm run dev                 # http://localhost:3000
```

### Demo accounts
Every seeded account uses the password **`demo123`**. You can also switch with the yellow **Demo: log in as…** menu.

| Account | Role in the demo |
| --- | --- |
| `priya@jease.test` | Seeker, PSG Tech student in Peelamedu |
| `arjun@jease.test` | Guitar teacher 800 m from Priya. Ranks #1 for her request |
| `karthik@jease.test` | Expert guitarist, but 8 km away and over budget |
| `meena@jease.test` | Tailor who gets matching open requests recommended |
| `senthil@jease.test` | Shop owner with an open guitar request |

## 5-minute demo script

1. **Landing:** the live ranking card, stats, categories and "Trending near Gandhipuram".
2. **Create a profile:** sign up, go through the 4 setup steps (click the map, add a skill, tick Saturday morning) and see the public profile.
3. **Search:** log in as Priya, search "gitar" (typo on purpose), tick **Verified skills only**, switch to **Map**.
4. **Request and match:** post "Beginner guitar lessons", next Saturday at 10:00 with a ₹300 budget. Arjun ranks #1. Open **Why Arjun ranked #1** and explain why Rohan (5★ from one review, 12 km away) and Divya (not free on Saturdays) rank lower. **Send request.**
5. **Accept:** switch to Arjun. The bell shows the invite. **Accept request**, then chat: "See you at 10!"
6. **Complete:** Arjun clicks **Mark work done**, then Priya clicks **Confirm it's done**.
7. **Rate:** Priya gives 5★ with tags and endorses Guitar. The screen shows Arjun's trust score going up.
8. **Bonus:** as Arjun, the Dashboard **Recommended** tab shows Senthil's request (**Offer to help**). Take the Photography quiz and earn the badge live.
9. **Close:** recap the innovations (explainable matching, Bayesian trust, availability overlap, verification levels, newcomer boost, two-sided recommendations).

Run `npm run db:reset` before each rehearsal. It takes about 4 seconds and is safe while the server is running.

## Live site: https://jease.vercel.app

Real users only. It's hosted on **Vercel** with a **Neon Postgres** database (Singapore), and stays online when the laptop is off.

- **Deploys automatically** on every push to `main`. The build (`scripts/vercel-build.mjs`) applies database migrations, loads the skills catalog and quiz questions (safe to re-run, never deletes users), then builds Next.js.
- **Two databases, one data model.** The laptop keeps SQLite for the offline demo. Vercel uses `prisma/postgres/schema.prisma`, which is generated from `prisma/schema.prisma` by `npm run pg:schema`. A unit test fails if they drift. After changing the models, run `npm run pg:schema` and add a new Postgres migration folder under `prisma/postgres/migrations/` (generate its SQL with `prisma migrate diff`).
- **Environment variables (Vercel → Settings):**
  - Set by hand: `SESSION_SECRET`, `DEMO_MODE=false`, and `APP_URL=https://jease.vercel.app` (used in password-reset links).
  - Added by the Neon integration: `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and related variables.
  - For password-reset emails: `GMAIL_USER` (the Gmail address) and `GMAIL_APP_PASSWORD`. That's a Google *App password* (Google Account → Security → 2-Step Verification → App passwords), never your normal password. Without them, the reset page still answers but no email is sent. Locally, the reset link is shown on screen instead.
- **Backups:** Neon keeps restore history for the database (Vercel → Storage → jease-db).
- On the live site, the demo menu is off, logins and sign-ups are rate-limited, cookies are `Secure`, and other people's map pins are shown at an approximate spot (about 550 m).
- There is no password reset yet, so ask friends to remember their passwords.

### Accounts, photos and the app

- **Passwords:** an eye button shows or hides the password. **Forgot password** emails a single-use link that expires in 30 minutes. Only a hash of it is stored, the answer is the same whether or not the email exists, requests are rate-limited, and resetting signs the account out on other devices.
- **Photos:** go to *Edit profile → Photos* for a profile photo (shown everywhere instead of initials) and up to 4 work photos with captions. Photos are resized in the browser, checked by their file signature (JPEG/PNG/WebP only) on the server, and stored in their own database tables.
- **Install as an app (PWA):** Chrome and Edge on Android and desktop show an *Install* banner. On iPhone it's Share → *Add to Home Screen*. The app opens full-screen at the dashboard, has shortcuts (Find help, Post a request, Dashboard), and shows a friendly page when offline.
- **Push notifications:** turn them on from the bell menu or the dashboard prompt. Every invite, accept, completion, review and new chat message is then also pushed to that device, even when J-Ease is closed. Tapping the notification opens the right page, and there's a **Test** button. On iPhone, push works only after *Add to Home Screen* (iOS 16.4+). Needs `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` (generate with `npx web-push generate-vapid-keys`), already set on Vercel.

### Showcase data on the live site

The live site includes **1,000 showcase people** across Tamil Nadu (600 helpers and 400 community members who book help), so every screen has data and every flow can be demoed solo. They're generated by `prisma/showcase/` and marked `isSample` in the database.
- **Coverage:** all **171 skills in 23 categories** and all 70 towns and neighbourhoods. The 25 most common services have several local helpers in Coimbatore, Chennai and Madurai, and in 9 more cities (Trichy, Salem, Tiruppur, Erode, Vellore, Tirunelveli, Thanjavur, Thoothukudi, Hosur).
- **History:** 3,500 completed jobs with 7,000 reviews, endorsements, quiz badges and trust scores, plus 92 open requests (4 per category).
- **Showcase people reply automatically.**
  - Invite one, and it accepts, says hello in chat and marks the job done, so you can confirm and rate.
  - Offer help on a showcase request, and the seeker accepts, then confirms with a review once you mark it done.
  - Each says it's a showcase profile, both in chat and on its profile page.
- **No one can log in as a showcase person** (random unusable passwords). Real users are never modified.
- **To reload or refresh the set:** add the Vercel environment variable `SEED_SHOWCASE=yes`, redeploy, then remove the variable. This replaces only showcase people and anything that involved them.
- **Locally**, run `SHOWCASE_CONFIRM=yes npx tsx prisma/showcase/run.ts` against the database in `DATABASE_URL`. Never point it at the demo `dev.db` unless you want the big dataset there.

### Backup option: serve from the laptop (Cloudflare tunnel)

If the hosted site is ever unavailable, the laptop can serve a separate real-data copy (`prisma/prod.db`) through a temporary public link:

1. One time: create `.env.production.local` with `DATABASE_URL="file:./prod.db"`, its own `SESSION_SECRET` and `DEMO_MODE="false"`. Put a checksum-verified `cloudflared.exe` at `../tools/cloudflared.exe`, then run `npm run prod:setup`.
2. Each time, in three terminals: `npm run prod:build`, `npm run prod:start` (port 3001), then `npm run prod:tunnel`, which prints a random https://….trycloudflare.com link. The link changes on every restart.
3. `npm run prod:backup` snapshots `prod.db` to `backups/`. The demo seed and `db:reset` refuse to touch `prod.db`.

## Testing from other laptops (same network)

1. On the host laptop, run `npm run dev` and note the **Network** address it prints, e.g. `http://172.26.0.171:3000`.
2. Teammates on the same Wi-Fi/LAN open that address in their browser. Nothing to install.
3. Everyone shares the same data. Each browser has its own login, so one person can be Priya and another Arjun.
4. "Use my location" needs HTTPS, so it won't work over a LAN address. Pick the area from the list instead.
5. If the page doesn't load, the network may block device-to-device traffic. Turn on Windows Mobile Hotspot on the host, have teammates join it, and use `http://192.168.137.1:3000`.

## Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app in development mode |
| `npm run db:setup` | First run: applies migrations and loads the demo data |
| `npm run db:reset` | Restores the demo data (safe while the dev server is running) |
| `npm run test` | Unit tests: matching, trust, availability, search, request state machine, catalog, showcase data, uploads and reset tokens (66 tests) |
| `npm run e2e` | Runs the whole demo flow plus chat, quiz and offers against the running dev server. Run `npm run db:reset` before and after |
| `npm run typecheck` / `npm run lint` | TypeScript and ESLint |
| `npm run build` | Production build |
| `npx tsx scripts/demo-ranking.ts` | Prints the ranked matches for the showcase guitar request |
| `node scripts/screenshots.mjs` | Full-page screenshots of key screens using headless Microsoft Edge |

## Tech and structure

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Prisma 6 with SQLite · Tailwind CSS 4 · Leaflet with OpenStreetMap · Fuse.js · Zod · Vitest. The UI components are hand-written; there's no component library.

```
prisma/            schema, migrations, seed + original demo data (people, skills, quiz banks)
src/app/           pages: landing, search, profile setup, providers, requests, dashboard, quizzes, API routes
src/actions/       server actions (auth, profile, requests, reviews, verification)
src/lib/           matching, reputation, recommendations, search, state machine, geo, availability
src/components/    UI: score meter, maps, chat, notification bell, rating form, quiz…
tests/             unit tests     scripts/   e2e flow, demo ranking, screenshots
```
