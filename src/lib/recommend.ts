import "server-only";
import type { ServiceRequest, Skill, User } from "@prisma/client";
import { loadCandidatesForSkills } from "@/lib/candidates";
import { db } from "@/lib/db";
import { distanceKm } from "@/lib/geo";
import { scoreCandidate, type MatchResult } from "@/lib/matching";
import { toMatchRequest } from "@/lib/requests";

type Point = { lat: number; lng: number };

export type RequestRecommendation = {
  request: ServiceRequest & { skill: Skill; seeker: Pick<User, "id" | "name"> };
  match: MatchResult;
};

/** Open requests this provider can serve, ranked by how well they fit (same engine as seekers see). */
export async function requestsForProvider(userId: string, limit = 5): Promise<RequestRecommendation[]> {
  const mine = await db.userSkill.findMany({ where: { userId }, select: { skillId: true } });
  if (mine.length === 0) return [];
  const skillIds = mine.map((s) => s.skillId);

  const [candidates, open] = await Promise.all([
    loadCandidatesForSkills(db, { skillIds }).then((all) => all.filter((c) => c.userId === userId)),
    db.serviceRequest.findMany({
      where: { status: "OPEN", skillId: { in: skillIds }, seekerId: { not: userId }, matches: { none: { providerId: userId } } },
      include: { skill: true, seeker: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const recs: RequestRecommendation[] = [];
  for (const request of open) {
    const cand = candidates.find((c) => c.skill.skillId === request.skillId);
    const match = cand && scoreCandidate(toMatchRequest(request), cand);
    if (match) recs.push({ request, match });
  }
  return recs.sort((a, b) => b.match.score - a.match.score).slice(0, limit);
}

export type CoBooking = { skill: Skill; because: Skill; people: number; providers: MatchResult[] };

/**
 * "People who booked X also booked Y": item-to-item co-occurrence over
 * completed requests, then the best nearby providers for each Y.
 */
export async function coBookedSkills(user: { id: string } & Point, limit = 3): Promise<CoBooking[]> {
  const done = await db.serviceRequest.findMany({ where: { status: "COMPLETED" }, select: { seekerId: true, skillId: true } });
  const bySeeker = new Map<string, Set<string>>();
  for (const r of done) {
    if (!bySeeker.has(r.seekerId)) bySeeker.set(r.seekerId, new Set());
    bySeeker.get(r.seekerId)!.add(r.skillId);
  }
  const mine = bySeeker.get(user.id);
  if (!mine?.size) return [];

  // For every skill Y the user hasn't booked, count other seekers who booked one of the user's skills X and Y.
  const counts = new Map<string, { people: number; because: Map<string, number> }>();
  for (const [seekerId, skills] of bySeeker) {
    if (seekerId === user.id) continue;
    const shared = [...skills].filter((s) => mine.has(s));
    if (shared.length === 0) continue;
    for (const y of skills) {
      if (mine.has(y)) continue;
      const entry = counts.get(y) ?? { people: 0, because: new Map() };
      entry.people++;
      for (const x of shared) entry.because.set(x, (entry.because.get(x) ?? 0) + 1);
      counts.set(y, entry);
    }
  }

  const top = [...counts.entries()].sort((a, b) => b[1].people - a[1].people).slice(0, limit);
  if (top.length === 0) return [];
  const skillRows = await db.skill.findMany({
    where: { id: { in: [...top.map(([y]) => y), ...top.flatMap(([, e]) => [...e.because.keys()])] } },
  });
  const skillById = new Map(skillRows.map((s) => [s.id, s]));

  return Promise.all(
    top.map(async ([y, e]) => {
      const because = [...e.because.entries()].sort((a, b) => b[1] - a[1])[0][0];
      return { skill: skillById.get(y)!, because: skillById.get(because)!, people: e.people, providers: await bestNearby(user, [y], 2) };
    }),
  );
}

/** Highest-scoring providers near a point for the given skills (no date, so general availability counts). */
export async function bestNearby(user: { id: string } & Point, skillIds: string[], limit: number, maxKm = 10): Promise<MatchResult[]> {
  const candidates = await loadCandidatesForSkills(db, { skillIds, excludeUserId: user.id });
  const best = new Map<string, MatchResult>();
  for (const c of candidates) {
    const r = scoreCandidate(
      { skillId: c.skill.skillId, lat: user.lat, lng: user.lng, mode: "IN_PERSON", durationMin: 60, urgency: "NORMAL", maxKm, seekerId: user.id },
      c,
    );
    if (r && (!best.has(c.userId) || r.score > best.get(c.userId)!.score)) best.set(c.userId, r);
  }
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Top-rated people nearby across all skills, for users with no booking history yet. */
export async function topRatedNearby(user: { id: string } & Point, limit = 3): Promise<MatchResult[]> {
  const all = await db.skill.findMany({ select: { id: true } });
  const results = await bestNearby(user, all.map((s) => s.id), 30, 8);
  return results.sort((a, b) => b.candidate.trustScore - a.candidate.trustScore).slice(0, limit);
}

export type Trend = { skill: Skill; count: number };

/** Skills requested most within `km` of a point recently (widens the window if it's quiet). */
export async function trendingNear(point: Point, km = 5, limit = 6): Promise<{ trends: Trend[]; days: number }> {
  for (const days of [30, 90, 365]) {
    const since = new Date(Date.now() - days * 86_400_000);
    const rows = await db.serviceRequest.findMany({
      where: { createdAt: { gte: since } },
      select: { skillId: true, lat: true, lng: true },
    });
    const counts = new Map<string, number>();
    for (const r of rows) if (distanceKm(point, r) <= km) counts.set(r.skillId, (counts.get(r.skillId) ?? 0) + 1);
    if (counts.size >= 3 || days === 365) {
      const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
      const skills = await db.skill.findMany({ where: { id: { in: top.map(([id]) => id) } } });
      return { days, trends: top.map(([id, count]) => ({ skill: skills.find((s) => s.id === id)!, count })) };
    }
  }
  return { days: 365, trends: [] };
}
