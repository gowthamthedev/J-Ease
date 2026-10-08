/**
 * Loads (or reloads) the showcase dataset into the database in DATABASE_URL.
 * Real users are kept. Run with:  SHOWCASE_CONFIRM=yes npx tsx prisma/showcase/run.ts
 */
import { PrismaClient } from "@prisma/client";
import { applyDatabaseEnvFallbacks } from "../../src/lib/dbEnv";
import { loadShowcase } from "./load";
import { buildShowcasePlan } from "./plan";

async function main() {
  if (process.env.SHOWCASE_CONFIRM !== "yes") {
    console.error("Refusing to run without SHOWCASE_CONFIRM=yes (this replaces all showcase profiles).");
    process.exit(1);
  }
  applyDatabaseEnvFallbacks();
  const db = new PrismaClient();
  try {
    const started = Date.now();
    const summary = await loadShowcase(db, buildShowcasePlan());
    console.log(`Showcase data loaded in ${((Date.now() - started) / 1000).toFixed(1)}s:`, summary);
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
