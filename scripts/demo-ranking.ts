/**
 * Prints the ranked matches for the showcase guitar request so the seed can
 * be tuned. Run with: npx tsx scripts/demo-ranking.ts
 */
import { PrismaClient } from "@prisma/client";
import { loadCandidates } from "../src/lib/candidates";
import { buildDemoRequest } from "../src/lib/demoRequest";
import { COMPONENT_KEYS, rankCandidates } from "../src/lib/matching";

const db = new PrismaClient();

async function main() {
  const req = await buildDemoRequest(db);
  if (!req) throw new Error("Seed data missing. Run npm run db:reset first.");
  const ranked = rankCandidates(req, await loadCandidates(db, { skillId: req.skillId, excludeUserId: req.seekerId }));
  console.table(
    ranked.map((r) => ({
      name: r.candidate.name,
      score: r.score,
      km: r.distanceKm.toFixed(1),
      trust: r.candidate.trustScore,
      ...Object.fromEntries(COMPONENT_KEYS.map((k) => [k, r.components[k].toFixed(2)])),
      boost: r.boost,
    })),
  );
  for (const r of ranked.slice(0, 4)) console.log(r.candidate.name, "→", r.reasons.map((x) => x.text).join(" | "));
}

main().finally(() => db.$disconnect());
