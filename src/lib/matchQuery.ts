import "server-only";
import { loadCandidates } from "@/lib/candidates";
import { db } from "@/lib/db";
import { buildDemoRequest } from "@/lib/demoRequest";
import { COMPONENT_KEYS, COMPONENT_LABELS, rankCandidates, type MatchRequest, type MatchResult } from "@/lib/matching";
import type { MeterPart } from "@/components/ScoreMeter";

export async function findMatches(req: MatchRequest): Promise<MatchResult[]> {
  const candidates = await loadCandidates(db, { skillId: req.skillId, excludeUserId: req.seekerId });
  return rankCandidates(req, candidates);
}

export async function findDemoMatches(limit = 3) {
  const req = await buildDemoRequest(db);
  return req ? (await findMatches(req)).slice(0, limit) : [];
}

/** The most decision-relevant reasons first: warnings, then distance, time and trust. */
export function summaryReasons(result: Pick<MatchResult, "reasons">, limit = 3): string[] {
  const order = ["proximity", "availability", "reputation", "price", "verification", "skill", "boost"];
  return [...result.reasons]
    .sort((a, b) => Number(b.tone === "warn") - Number(a.tone === "warn") || order.indexOf(a.key) - order.indexOf(b.key))
    .slice(0, limit)
    .map((r) => r.text);
}

/** Score components in the shape the woven ScoreMeter draws. */
export function meterParts(result: Pick<MatchResult, "components" | "weights" | "boost">): MeterPart[] {
  const parts: MeterPart[] = COMPONENT_KEYS.map((k) => ({
    key: k,
    label: COMPONENT_LABELS[k],
    value: result.components[k],
    weight: result.weights[k],
  }));
  if (result.boost > 0) parts.push({ key: "boost", label: "Newcomer boost", value: 1, weight: result.boost });
  return parts;
}
