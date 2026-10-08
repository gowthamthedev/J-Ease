// Vercel build: Postgres client → apply migrations → load skills catalog → Next.js build.
// Needs DATABASE_URL + DATABASE_URL_UNPOOLED (added by the Neon integration) and SESSION_SECRET.
import { spawnSync } from "node:child_process";

// Accept either Neon-style or Vercel Postgres-style variable names (same mapping as src/lib/dbEnv.ts).
const env = process.env;
if (env.POSTGRES_PRISMA_URL && !env.DATABASE_URL?.startsWith("file:")) env.DATABASE_URL = env.POSTGRES_PRISMA_URL;
env.DATABASE_URL ||= env.POSTGRES_URL || "";
env.DATABASE_URL_UNPOOLED ||= env.POSTGRES_URL_NON_POOLING || env.DATABASE_URL;

const required = ["DATABASE_URL", "DATABASE_URL_UNPOOLED", "SESSION_SECRET"];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}. Add them in Vercel → Project → Settings → Environment Variables.`);
  process.exit(1);
}
if (process.env.SESSION_SECRET.length < 32) {
  console.error("SESSION_SECRET must be at least 32 characters.");
  process.exit(1);
}

const schema = "prisma/postgres/schema.prisma";
const steps = [
  ["node", ["scripts/pg-schema.mjs", "--check"]],
  ["npx", ["prisma", "generate", "--schema", schema]],
  ["npx", ["prisma", "migrate", "deploy", "--schema", schema]],
  ["npx", ["tsx", "prisma/seed-catalog.ts"]],
  // One-off: set SEED_SHOWCASE=yes on Vercel to (re)load the showcase profiles, then remove it.
  ...(env.SEED_SHOWCASE === "yes" ? [["npx", ["tsx", "prisma/showcase/run.ts"]]] : []),
  ["npx", ["next", "build"]],
];
if (env.SEED_SHOWCASE === "yes") env.SHOWCASE_CONFIRM = "yes";

for (const [cmd, args] of steps) {
  console.log(`\n▶ ${cmd} ${args.join(" ")}`);
  const result = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
