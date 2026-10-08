// Runs the public (real-data) site from this laptop, separate from the demo dev server.
//
//   node scripts/prod.mjs setup    create/upgrade prisma/prod.db and load the skills catalog
//   node scripts/prod.mjs build    production build
//   node scripts/prod.mjs start    serve on http://localhost:3001 (real data, demo menu off)
//   node scripts/prod.mjs tunnel   public https link via Cloudflare quick tunnel
//   node scripts/prod.mjs backup   consistent snapshot to backups/prod-<time>.db
//
// Settings come from .env.production.local (DATABASE_URL, SESSION_SECRET, DEMO_MODE=false).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const envFile = join(root, ".env.production.local");
const PORT = process.env.PORT ?? "3001";

function loadEnv() {
  if (!existsSync(envFile)) {
    console.error("Missing .env.production.local. See README → 'Going live'.");
    process.exit(1);
  }
  const env = {};
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*"?(.*?)"?\s*$/.exec(line);
    if (m) env[m[1]] = m[2];
  }
  if (!env.DATABASE_URL?.includes("prod")) {
    console.error('DATABASE_URL in .env.production.local must point at the production database (e.g. "file:./prod.db").');
    process.exit(1);
  }
  return { ...process.env, ...env, NODE_ENV: "production" };
}

function run(cmd, args, env) {
  return new Promise((resolveRun, reject) => {
    // npx is a .cmd shim on Windows, so it needs a shell; pass one command string (no separate args).
    const useShell = process.platform === "win32" && cmd === "npx";
    const child = useShell
      ? spawn([cmd, ...args].join(" "), { cwd: root, env, stdio: "inherit", shell: true })
      : spawn(cmd, args, { cwd: root, env, stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? resolveRun() : reject(new Error(`${cmd} ${args.join(" ")} exited with ${code}`))));
  });
}

const [command] = process.argv.slice(2);
const env = loadEnv();

switch (command) {
  case "setup":
    await run("npx", ["prisma", "migrate", "deploy"], env);
    await run("npx", ["tsx", "prisma/seed-catalog.ts"], env);
    break;
  case "build":
    await run("npx", ["next", "build"], env);
    break;
  case "start":
    await run("npx", ["next", "start", "-p", PORT], env);
    break;
  case "tunnel": {
    const exe = process.env.CLOUDFLARED ?? resolve(root, "..", "tools", "cloudflared.exe");
    if (!existsSync(exe)) {
      console.error(`cloudflared not found at ${exe}. See README → 'Going live'.`);
      process.exit(1);
    }
    console.log("Starting a Cloudflare quick tunnel. Your public link is the https://….trycloudflare.com URL below.");
    await run(exe, ["tunnel", "--no-autoupdate", "--url", `http://localhost:${PORT}`], env);
    break;
  }
  case "backup": {
    const require = createRequire(join(root, "package.json"));
    process.env.DATABASE_URL = env.DATABASE_URL;
    const { PrismaClient } = require("@prisma/client");
    const db = new PrismaClient();
    mkdirSync(join(root, "backups"), { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const target = join(root, "backups", `prod-${stamp}.db`).replace(/\\/g, "/");
    // VACUUM INTO writes a consistent copy even while the site is running.
    await db.$executeRawUnsafe(`VACUUM INTO '${target}'`);
    await db.$disconnect();
    console.log(`Backup written to ${target}`);
    break;
  }
  default:
    console.log("Usage: node scripts/prod.mjs <setup|build|start|tunnel|backup>");
    process.exit(1);
}
