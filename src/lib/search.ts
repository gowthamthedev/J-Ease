import Fuse from "fuse.js";
import { CATEGORIES, DEFAULT_MAX_KM, REQUEST_MODES, type RequestMode } from "@/lib/constants";

/** Upper end of the search distance slider. */
export const MAX_SEARCH_KM = 100;
import type { MatchResult } from "@/lib/matching";
import { verificationTier } from "@/lib/verification";

export type SkillDoc = { id: string; name: string; category: string; synonyms: string[] };

export const SORTS = ["best", "near", "rating", "price"] as const;
export type SortKey = (typeof SORTS)[number];

export const SORT_LABELS: Record<SortKey, string> = {
  best: "Best match",
  near: "Nearest",
  rating: "Top rated",
  price: "Lowest price",
};

export type SearchFilters = {
  q: string;
  cat: string;
  area: string;
  km: number;
  minRating: number;
  verified: boolean;
  day: number | null;
  mode: RequestMode;
  maxRate: number | null;
  sort: SortKey;
};

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseSearchParams(params: Params): SearchFilters {
  const num = (key: string) => {
    const raw = one(params[key]);
    const n = Number(raw);
    return raw !== "" && Number.isFinite(n) ? n : null;
  };
  const day = num("day");
  const sort = one(params.sort) as SortKey;
  const mode = one(params.mode) as RequestMode;
  const cat = one(params.cat);
  return {
    q: one(params.q).trim().slice(0, 80),
    cat: (CATEGORIES as readonly string[]).includes(cat) ? cat : "",
    area: one(params.area),
    km: Math.min(MAX_SEARCH_KM, Math.max(1, num("km") ?? DEFAULT_MAX_KM)),
    minRating: Math.min(5, Math.max(0, num("minRating") ?? 0)),
    verified: one(params.verified) === "1",
    day: day !== null && Number.isInteger(day) && day >= 0 && day <= 6 ? day : null,
    mode: REQUEST_MODES.includes(mode) ? mode : "IN_PERSON",
    maxRate: num("maxRate"),
    sort: SORTS.includes(sort) ? sort : "best",
  };
}

const MATCH_THRESHOLD = 0.35;

/**
 * Typo-tolerant skill lookup: "gitar" → Guitar, "fan repair" → Electrical
 * Repair. Scores the whole query and each word, keeping the best per skill.
 */
export function resolveSkills(query: string, skills: SkillDoc[]): { skill: SkillDoc; score: number }[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const fuse = new Fuse(skills, {
    keys: [
      { name: "name", weight: 0.6 },
      { name: "synonyms", weight: 0.35 },
      { name: "category", weight: 0.05 },
    ],
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.4,
  });

  const words = q.split(/\s+/).filter((w) => w.length >= 3);
  const best = new Map<string, number>();
  for (const term of new Set([q, ...words])) {
    for (const hit of fuse.search(term)) {
      const score = hit.score ?? 1;
      const prev = best.get(hit.item.id);
      if (prev === undefined || score < prev) best.set(hit.item.id, score);
    }
  }

  const ranked = [...best.entries()]
    .filter(([, score]) => score <= MATCH_THRESHOLD)
    .sort((a, b) => a[1] - b[1])
    .map(([id, score]) => ({ skill: skills.find((s) => s.id === id)!, score }));

  // When one skill is a clear hit, drop weaker look-alikes.
  if (ranked.length > 1 && ranked[0].score < 0.05) return ranked.filter((r) => r.score <= ranked[0].score + 0.12);
  return ranked.slice(0, 4);
}

/**
 * Live typeahead for the hero (and similar) search box. Looser than resolveSkills —
 * shows a browsable list of catalog skills as the person types.
 */
export function suggestSkills(query: string, skills: SkillDoc[], limit = 8): SkillDoc[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  if (q.length === 1) {
    return skills
      .filter((s) => s.name.toLowerCase().startsWith(q) || s.category.toLowerCase().startsWith(q))
      .slice(0, limit);
  }

  const fuse = new Fuse(skills, {
    keys: [
      { name: "name", weight: 0.55 },
      { name: "synonyms", weight: 0.35 },
      { name: "category", weight: 0.1 },
    ],
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.42,
  });

  return fuse
    .search(q)
    .slice(0, limit)
    .map((hit) => hit.item);
}

export function applySearchFilters(results: MatchResult[], f: SearchFilters): MatchResult[] {
  const filtered = results.filter(({ candidate: c }) => {
    if (f.minRating > 0 && (c.ratingCount === 0 || c.ratingAvg < f.minRating)) return false;
    if (f.verified && verificationTier(c.skill.quizPassed, c.skill.endorsementCount).value < 0.6) return false;
    if (f.day !== null && !c.slots.some((s) => s.dayOfWeek === f.day)) return false;
    if (f.maxRate !== null && c.skill.ratePerHour > f.maxRate) return false;
    return true;
  });

  const by: Record<SortKey, (a: MatchResult, b: MatchResult) => number> = {
    best: (a, b) => b.score - a.score,
    near: (a, b) => a.distanceKm - b.distanceKm,
    rating: (a, b) => b.candidate.trustScore - a.candidate.trustScore,
    price: (a, b) => a.candidate.skill.ratePerHour - b.candidate.skill.ratePerHour,
  };
  return filtered.sort((a, b) => by[f.sort](a, b) || b.score - a.score);
}
