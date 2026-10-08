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

## Going live (real users, public link)

The public site runs from this laptop as a **separate production server with its own database** (`prisma/prod.db`, real users only). The demo dev server and its seeded data on port 3000 stay untouched.

**One-time setup**
1. Create `.env.production.local` (git-ignored):
   ```
   DATABASE_URL="file:./prod.db"
   SESSION_SECRET="<a different long random string>"
   DEMO_MODE="false"
   ```
2. Download `cloudflared-windows-amd64.exe` from Cloudflare's GitHub releases, verify its SHA-256 against the release notes, and save it as `../tools/cloudflared.exe` (or set `CLOUDFLARED` to its path).
3. `npm run prod:setup` creates `prod.db` and loads only the skills catalog and quiz questions (no people).

**Each time you go live** (three terminals, leave them running):
```bash
npm run prod:build     # after any code change
npm run prod:start     # http://localhost:3001
npm run prod:tunnel    # prints the public https://….trycloudflare.com link
```

**Good to know**
- The quick-tunnel link **changes every time the tunnel restarts**. Share the new one. A permanent address needs a free Cloudflare account and a domain.
- The site is only up while the laptop is on, awake and online.
- `npm run prod:backup` writes a consistent snapshot to `backups/` even while the site runs. Back up before demos.
- `npm run db:reset` and the demo seed **refuse to touch `prod.db`**. `prod:setup` is safe to re-run and never deletes users.
- On the public site, the demo menu is off, logins and sign-ups are rate-limited, cookies are `Secure`, and other people's map pins are shown at an approximate spot (about 550 m).
- There is no password reset yet, so ask friends to remember their passwords.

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
| `npm run test` | Unit tests: matching, trust, availability, search, request state machine (47 tests) |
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
