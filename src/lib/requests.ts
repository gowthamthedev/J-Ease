import "server-only";
import type { ServiceRequest } from "@prisma/client";
import { loadCandidates } from "@/lib/candidates";
import {
  REQUEST_MODES,
  URGENCIES,
  type MatchStatus,
  type RequestMode,
  type RequestStatus,
  type Urgency,
} from "@/lib/constants";
import type { RequestSnapshot } from "@/lib/requestMachine";
import { db } from "@/lib/db";
import { rankCandidates, type MatchRequest, type MatchResult } from "@/lib/matching";

/** Completed jobs from the last 30 days that this user hasn't reviewed yet. */
export function jobsAwaitingMyReview(userId: string) {
  return db.serviceRequest.findMany({
    where: {
      status: "COMPLETED",
      OR: [{ seekerId: userId }, { providerId: userId }],
      reviews: { none: { reviewerId: userId } },
      completedAt: { gte: new Date(Date.now() - 30 * 86_400_000) },
    },
    select: { id: true, title: true },
  });
}

/** Loads a request plus the snapshot the state machine needs. */
export async function loadRequestSnapshot(id: string) {
  const request = await db.serviceRequest.findUnique({
    where: { id },
    include: {
      matches: { select: { id: true, providerId: true, status: true } },
      reviews: { select: { reviewerId: true } },
      skill: { select: { id: true, name: true } },
    },
  });
  if (!request) return null;
  const snapshot: RequestSnapshot = {
    status: request.status as RequestStatus,
    seekerId: request.seekerId,
    providerId: request.providerId,
    matches: request.matches.map((m) => ({ providerId: m.providerId, status: m.status as MatchStatus })),
    reviews: request.reviews,
  };
  return { request, snapshot };
}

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
