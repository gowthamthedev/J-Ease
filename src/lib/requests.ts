import "server-only";
import type { ServiceRequest } from "@prisma/client";
import { loadCandidates } from "@/lib/candidates";
import { REQUEST_MODES, URGENCIES, type RequestMode, type Urgency } from "@/lib/constants";
import { db } from "@/lib/db";
import { rankCandidates, type MatchRequest, type MatchResult } from "@/lib/matching";

export function toMatchRequest(r: ServiceRequest): MatchRequest {
  return {
    skillId: r.skillId,
    text: `${r.title} ${r.description}`,
    lat: r.lat,
    lng: r.lng,
    mode: REQUEST_MODES.includes(r.mode as RequestMode) ? (r.mode as RequestMode) : "IN_PERSON",
    preferredDate: r.preferredDate,
    startMin: r.startMin,
    durationMin: r.durationMin,
    budget: r.budget,
    urgency: URGENCIES.includes(r.urgency as Urgency) ? (r.urgency as Urgency) : "NORMAL",
    seekerId: r.seekerId,
  };
}

export async function matchesForRequest(r: ServiceRequest): Promise<MatchResult[]> {
  return rankCandidates(toMatchRequest(r), await loadCandidates(db, { skillId: r.skillId, excludeUserId: r.seekerId }));
}

/** Snapshot of the score stored on a Match row so it can be shown later. */
export function breakdownJson(m: MatchResult): string {
  return JSON.stringify({
    components: m.components,
    weights: m.weights,
    boost: m.boost,
    distanceKm: m.distanceKm,
    reasons: m.reasons,
  });
}

export type StoredBreakdown = Pick<MatchResult, "components" | "weights" | "boost" | "distanceKm" | "reasons">;

export function parseBreakdown(json: string): StoredBreakdown | null {
  try {
    const b = JSON.parse(json) as Partial<StoredBreakdown>;
    return b.components && b.weights ? { boost: 0, distanceKm: 0, reasons: [], ...b } as StoredBreakdown : null;
  } catch {
    return null;
  }
}

/** Parses a local date string (YYYY-MM-DD) to local midnight. */
export function parseLocalDate(value: string): Date | null {
  if (!value) return null;
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}
