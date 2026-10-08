<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# J-Ease project notes

- Stack: Next.js 16.3 (App Router, Turbopack), React 19.2, Prisma 6 + SQLite, Tailwind 4, Vitest 4.
- Verify after changes: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.
- First-time DB: `npm run db:setup` (migrate deploy + seed). Reset demo data: `npm run db:reset` (seed only; works while `next dev` runs).
- Never run `prisma migrate reset`/`migrate deploy` while `next dev` is running: the DB is in WAL mode and the schema engine hits "database is locked" (a failed reset truncated dev.db once). Stop the dev server first for schema changes.
- Tune ranking with `npx tsx scripts/demo-ranking.ts` (expected order: Arjun > Karthik > Rohan > Divya).
- Browser preview proxies 127.0.0.1:<port> → localhost:3000. `next.config.ts` (dev phase only) allows that origin for dev assets and Server Actions; without it every form (login, switcher) fails with "Invalid Server Actions request". Config changes need a dev server restart.
- Teammates use the live dev server over the LAN: prefer writing a file in one go over many partial edits, since every intermediate save hot-reloads for them (broken JSX shows as errors in their browser).
- Maps: `src/components/map/` (`AreaMap` wrapper with `ssr:false`, `MapCanvas` = react-leaflet, `types.ts` safe for server components). Pins are divIcons styled by `.jease-pin*` in globals.css.
- Don't add a root `app/loading.tsx`: its Suspense boundary streams a 200 before `notFound()` runs, so 404 pages return 200. The same applies to `redirect()` (it degrades to a meta refresh), so the loading skeleton lives only on `/search`, which has neither.
- Visual checks: `node scripts/screenshots.mjs <outDir>` (headless Edge via CDP; `SHOTS` env var takes `[[name, path, {width,height,as,wait}]]`, `as` = demo email to log in).
- **Live site: https://jease.vercel.app** (Vercel project `j-ease`, auto-deploys from `main`; Neon Postgres `jease-db` in Singapore). Build = `scripts/vercel-build.mjs`. Postgres schema `prisma/postgres/schema.prisma` is GENERATED (`npm run pg:schema`); add Postgres migrations under `prisma/postgres/migrations/`. Connection vars are mapped in `src/lib/dbEnv.ts`. Vercel CLI: use `npx vercel@62.1.0` (newer releases were < 7 days old). Never `vercel env pull` into `.env.local` (it would point the SQLite dev server at Postgres); pull to a temp file and delete it.
- Showcase data (live): 1,000 `isSample` people (600 helpers + 400 members) from `prisma/showcase/` (plan.ts = deterministic data, load.ts = bulk loader that never touches real users, run.ts needs SHOWCASE_CONFIRM=yes). Reload on Vercel by setting `SEED_SHOWCASE=yes`, redeploying, then REMOVING the variable (otherwise every deploy reloads it). Auto-replies live in `src/lib/showcase.ts` (hooked into sendInvite, offerHelp, MARK_DONE). Skills catalog = 171 skills / 23 categories in `prisma/data/skills.ts` (keep the first 32 slugs stable for the laptop demo).
- UI system: tokens in `src/app/globals.css`. Use `bg-surface` (never `bg-white`) and `bg-brand` / `bg-brand-deep` for solid brand fills so dark mode works (`.dark` re-tunes every token; `@custom-variant dark` = `.dark` class set by `THEME_BOOT_SCRIPT` in `src/lib/theme.ts`). Buttons use `.btn-*` classes; motion utilities: `animate-rise`, `animate-pop-in`, `animate-settle`, `.stagger` (+ `--i`), `.lift`, `.skeleton`, `<Reveal>` / `<CountUp>` in `src/components/motion.tsx`. Background = `WovenBackground`, first-visit splash = `Splash` (CSS only), top progress = `RouteProgress`, page entrance = `app/template.tsx`. Account menu = `ProfileMenu`. Respect reduced motion (globals handle it). Don't put backticks inside `node -e "..."` shell strings (bash executes them); write a temp .mjs file instead.
- Images (Avatar, WorkPhoto) live in their own tables so user queries never load blobs; pass `userId` + `avatarVersion` to `<Avatar>` to show photos. Password resets: `src/actions/passwordReset.ts` (needs APP_URL in prod; email via GMAIL_USER/GMAIL_APP_PASSWORD, dev shows the link). `User.sessionVersion` invalidates old sessions. PWA: `src/app/manifest.ts`, `public/sw.js` (registered in production, or on demand when push is enabled; asset caching skipped on the dev port). Web Push: `src/lib/push.ts` (called from `notify()` via `after()`), `src/app/api/push`, `src/components/PushToggle.tsx`; VAPID keys in .env / Vercel, icons from `src/lib/brandIcon.tsx`.
- To query the live Postgres from the laptop without breaking the SQLite client: generate a temp client with `output = "../node_modules/.prisma-pg-temp"`, `vercel env pull` into a temp file outside the repo, then delete both.
- Laptop fallback (no longer the main public site) — two servers on the host laptop: **dev/demo** = `npm run dev` on :3000 with `prisma/dev.db` (seeded people); **public/real** = `npm run prod:build && npm run prod:start` on :3001 with `prisma/prod.db` (settings in `.env.production.local`, DEMO_MODE=false), exposed by `npm run prod:tunnel` (cloudflared quick tunnel, binary at `../tools/cloudflared.exe`). Rebuild + restart :3001 after code changes. Never run the demo seed or `e2e` against prod (the seed refuses if DATABASE_URL contains "prod").
- Service area is Tamil Nadu (`SERVICE_AREA`, `LOCALITIES` grouped by region in `src/lib/geo.ts`). Other people's map pins go through `approximate()`.
- Dev server: stopping the shell does not kill the Next child process on Windows; use `taskkill //PID <npm pid> //F //T`. If Turbopack panics after a restart, delete `.next/dev`.
- UI kit is hand-written in `src/components/ui/` (no shadcn); all code, copy and seed content are original. Plagiarism checks apply.
- Pin new dependencies to versions published at least 7 days ago (`--save-exact`).
- Theme tokens live in `src/app/globals.css` (`loom` = brand blue, #1128a6 is loom-600; `turmeric` accent, `leaf` green, `chili` red, `ink`/`muted`/`line`/`paper`).
- Brand: tagline "Jobs Made Easy.", logo files in `public/brand/`, SVG mark in `src/components/Logo.tsx` and `src/app/icon.svg`. The "ease" wordmark uses Montserrat (`font-brand`).
- Every Server Action must check the session user and role (`requireUser()`).
