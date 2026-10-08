# J-Ease

J-Ease helps people in Coimbatore find neighbours and students who can teach, fix, design or help with something nearby. It was built for HACKNOVA 2026 (problem HN-WEB-02, Intelligent Local Skill & Service Exchange).

Here's how it works: you create a profile, search for a skill or post a request, and get a ranked list of matches. You send the request, the provider accepts, you chat, the job gets done, and both of you rate each other. Each match shows why it ranked where it did: skill fit, distance, availability overlap, trust score, verification and price.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env        # then set SESSION_SECRET to a long random string
npm run db:setup            # creates the SQLite database and loads demo data
npm run dev                 # http://localhost:3000
```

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
| `npx tsx scripts/demo-ranking.ts` | Prints the ranked matches for the showcase guitar request |
| `npm run test` | Runs the unit tests (matching, reputation, availability, request flow) |
| `npm run e2e` | Runs the full demo flow against the running dev server (then `npm run db:reset`) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run build` | Production build |

## Tech

Next.js (App Router) · TypeScript · Prisma with SQLite · Tailwind CSS · Leaflet with OpenStreetMap tiles · Vitest
