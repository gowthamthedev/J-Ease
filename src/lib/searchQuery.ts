import "server-only";
import { loadCandidatesForSkills } from "@/lib/candidates";
import { db } from "@/lib/db";
import { findLocality, type LatLng } from "@/lib/geo";
import { scoreCandidate, type MatchResult } from "@/lib/matching";
import { applySearchFilters, resolveSkills, type SearchFilters, type SkillDoc } from "@/lib/search";
import type { CurrentUser } from "@/lib/session";

export type SearchOutcome = {
  results: MatchResult[];
  /** Closest matches beyond the distance limit, shown when nothing is nearby. */
  elsewhere: MatchResult[];
  skills: SkillDoc[];
  origin: LatLng & { name: string; isViewer: boolean };
  unmatchedQuery: boolean;
};

export async function getSkillDocs(): Promise<SkillDoc[]> {
  const rows = await db.skill.findMany({ orderBy: { name: "asc" } });
  return rows.map((s) => ({ id: s.id, name: s.name, category: s.category, synonyms: s.synonyms.split(",").filter(Boolean) }));
}

export async function runSearch(f: SearchFilters, viewer: CurrentUser | null): Promise<SearchOutcome> {
  const docs = await getSkillDocs();
  let skills = f.q ? resolveSkills(f.q, docs).map((r) => r.skill) : docs;
  if (f.cat) skills = skills.filter((s) => s.category === f.cat);

  const area = findLocality(f.area);
  const origin = area
    ? { ...area, isViewer: false }
    : viewer?.locality
      ? { name: viewer.locality, lat: viewer.lat, lng: viewer.lng, isViewer: true }
      : { ...findLocality("Gandhipuram")!, isViewer: false };

  const candidates = await loadCandidatesForSkills(db, { skillIds: skills.map((s) => s.id), excludeUserId: viewer?.id });

  // Score each provider skill as an exact match; keep each provider's best skill.
  const best = new Map<string, MatchResult>();
  for (const c of candidates) {
    const r = scoreCandidate(
      {
        skillId: c.skill.skillId,
        text: f.q,
        lat: origin.lat,
        lng: origin.lng,
        mode: f.mode,
        durationMin: 60,
        budget: f.maxRate,
        urgency: "NORMAL",
        maxKm: f.km,
        seekerId: viewer?.id,
        seekerTravels: true,
      },
      c,
    );
    if (r && (!best.has(c.userId) || r.score > best.get(c.userId)!.score)) best.set(c.userId, r);
  }

  const results = applySearchFilters([...best.values()], f);

  // Nobody nearby: show the closest people anywhere in Tamil Nadu instead of a dead end.
  let elsewhere: MatchResult[] = [];
  if (results.length === 0 && (f.q || f.cat) && skills.length > 0) {
    const far = new Map<string, MatchResult>();
    for (const c of candidates) {
      const r = scoreCandidate(
        { skillId: c.skill.skillId, text: f.q, lat: origin.lat, lng: origin.lng, mode: "IN_PERSON", durationMin: 60, urgency: "NORMAL", maxKm: 1000, seekerId: viewer?.id },
        { ...c, radiusKm: 1000, mode: c.mode === "ONLINE" ? "BOTH" : c.mode },
      );
      if (r && (!far.has(c.userId) || r.distanceKm < far.get(c.userId)!.distanceKm)) far.set(c.userId, r);
    }
    elsewhere = [...far.values()].sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 5);
  }

  return {
    results,
    elsewhere,
    skills: f.q || f.cat ? skills : [],
    origin,
    unmatchedQuery: !!f.q && skills.length === 0,
  };
}
