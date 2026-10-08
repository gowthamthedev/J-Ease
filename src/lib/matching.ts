/**
 * Explainable matching engine. Scores each provider against a request on six
 * components (each 0..1), combines them with urgency-aware weights, and
 * returns human-readable reasons. Pure: no database access.
 */
import { DAY_FULL_NAMES, formatRange, overlapMinutes, weeklyMinutes, type Slot } from "@/lib/availability";
import { DEFAULT_MAX_KM, LEVEL_LABELS, type RequestMode, type Urgency, type UserMode } from "@/lib/constants";
import { distanceKm, formatKm } from "@/lib/geo";
import { clamp01 } from "@/lib/reputation";
import { verificationTier } from "@/lib/verification";

export const COMPONENT_KEYS = ["skill", "proximity", "availability", "reputation", "verification", "price"] as const;
export type ComponentKey = (typeof COMPONENT_KEYS)[number];
export type Components = Record<ComponentKey, number>;

export const COMPONENT_LABELS: Record<ComponentKey, string> = {
  skill: "Skill fit",
  proximity: "Distance",
  availability: "Free at that time",
  reputation: "Trust score",
  verification: "Verification",
  price: "Within budget",
};

export const DEFAULT_WEIGHTS: Components = {
  skill: 0.3,
  proximity: 0.2,
  availability: 0.2,
  reputation: 0.2,
  verification: 0.05,
  price: 0.05,
};

/** Urgent requests care more about who is close and free right now. */
export const URGENT_WEIGHTS: Components = {
  skill: 0.25,
  proximity: 0.25,
  availability: 0.3,
  reputation: 0.15,
  verification: 0.025,
  price: 0.025,
};

/** Small lift for people with fewer than 3 reviews, so newcomers get seen. */
export const NEWCOMER_BOOST = 0.04;
export const NEWCOMER_REVIEW_THRESHOLD = 3;

/** Related (same-category) skills count for a bit over half an exact match. */
const RELATED_SKILL_FACTOR = 0.55;
/** Distance (km) at which proximity has decayed to ~37%. */
const DISTANCE_DECAY_KM = 6;

export type MatchRequest = {
  skillId: string;
  text?: string;
  lat: number;
  lng: number;
  mode: RequestMode;
  /** Local-midnight date of the session, if the seeker picked one. */
  preferredDate?: Date | null;
  startMin?: number | null;
  durationMin: number;
  budget?: number | null;
  urgency: Urgency;
  maxKm?: number | null;
  seekerId?: string | null;
  /**
   * Browsing search: the seeker sets the distance limit and may travel to the helper,
   * so a helper's own travel radius only lowers the score instead of hiding them.
   * Requests (invites/offers) keep the helper's radius as a hard limit.
   */
  seekerTravels?: boolean;
};

export type Candidate = {
  userId: string;
  name: string;
  /** Profile photo version (0 = none), for avatar URLs. */
  avatarVersion?: number;
  headline: string;
  locality: string;
  lat: number;
  lng: number;
  radiusKm: number;
  mode: UserMode;
  trustScore: number;
  ratingAvg: number;
  ratingCount: number;
  completedCount: number;
  slots: Slot[];
  skill: {
    userSkillId: string;
    skillId: string;
    name: string;
    category: string;
    level: number;
    ratePerHour: number;
    description: string;
    quizPassed: boolean;
    endorsementCount: number;
  };
};

export type ReasonTone = "good" | "neutral" | "warn";
export type Reason = { key: ComponentKey | "boost"; text: string; tone: ReasonTone };

export type MatchResult = {
  candidate: Candidate;
  score: number;
  components: Components;
  weights: Components;
  boost: number;
  distanceKm: number;
  exactSkill: boolean;
  reasons: Reason[];
};

export function weightsFor(urgency: Urgency): Components {
  return urgency === "HIGH" ? URGENT_WEIGHTS : DEFAULT_WEIGHTS;
}

const STOP_WORDS = new Set(["a", "an", "and", "the", "for", "to", "of", "in", "on", "with", "my", "me", "i", "need", "help", "want"]);

function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 2 && !STOP_WORDS.has(t)),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const t of a) if (b.has(t)) shared++;
  return shared / (a.size + b.size - shared);
}

/** Scores one provider skill against a request, or null if it can't serve it. */
export function scoreCandidate(req: MatchRequest, cand: Candidate): MatchResult | null {
  if (req.seekerId && cand.userId === req.seekerId) return null;

  const inPerson = req.mode === "IN_PERSON";
  if (inPerson && cand.mode === "ONLINE") return null;
  if (!inPerson && cand.mode === "IN_PERSON") return null;

  const km = distanceKm(req, cand);
  const limit = req.seekerTravels ? (req.maxKm ?? DEFAULT_MAX_KM) : Math.min(cand.radiusKm, req.maxKm ?? DEFAULT_MAX_KM);
  if (inPerson && km > limit) return null;
  const beyondTheirRadius = inPerson && km > cand.radiusKm;

  const exactSkill = cand.skill.skillId === req.skillId;
  const reasons: Reason[] = [];

  // Skill fit: exact vs related skill, scaled by level, nudged by keyword overlap.
  const keywordOverlap = req.text ? jaccard(tokens(req.text), tokens(`${cand.skill.name} ${cand.skill.description}`)) : 0;
  const skill = clamp01((exactSkill ? 1 : RELATED_SKILL_FACTOR) * (0.6 + (0.4 * cand.skill.level) / 5) + 0.1 * keywordOverlap);
  if (!exactSkill) reasons.push({ key: "skill", text: `Related skill: ${cand.skill.name}`, tone: "warn" });
  else if (cand.skill.level >= 4) reasons.push({ key: "skill", text: `${LEVEL_LABELS[cand.skill.level]} level`, tone: "good" });

  // Proximity: exponential decay with distance; irrelevant for online sessions.
  const proximity = inPerson ? Math.exp(-km / DISTANCE_DECAY_KM) : 1;
  reasons.push(
    inPerson
      ? { key: "proximity", text: `${formatKm(km)} away`, tone: km <= 3 ? "good" : km <= 8 ? "neutral" : "warn" }
      : { key: "proximity", text: "Online session", tone: "neutral" },
  );
  if (beyondTheirRadius) reasons.push({ key: "proximity", text: `Usually travels up to ${formatKm(cand.radiusKm)}`, tone: "warn" });

  // Availability: overlap with the requested slot, or general weekly free time.
  let availability: number;
  if (req.preferredDate && req.startMin != null) {
    const day = req.preferredDate.getDay();
    const end = req.startMin + req.durationMin;
    availability = clamp01(overlapMinutes(cand.slots, day, req.startMin, end) / req.durationMin);
    const when = `${DAY_FULL_NAMES[day]} ${formatRange(req.startMin, end)}`;
    reasons.push(
      availability >= 1
        ? { key: "availability", text: `Free ${when}`, tone: "good" }
        : availability > 0
          ? { key: "availability", text: `Partly free ${when}`, tone: "warn" }
          : { key: "availability", text: `Not usually free ${when}`, tone: "warn" },
    );
  } else {
    const hours = Math.round(weeklyMinutes(cand.slots) / 60);
    availability = clamp01(hours / 20);
    reasons.push({ key: "availability", text: `Free about ${hours} hrs a week`, tone: hours >= 10 ? "good" : "neutral" });
  }

  const reputation = clamp01(cand.trustScore / 100);
  reasons.push(
    cand.ratingCount > 0
      ? {
          key: "reputation",
          text: `${cand.ratingAvg.toFixed(1)}★ from ${cand.ratingCount} review${cand.ratingCount === 1 ? "" : "s"}`,
          tone: cand.ratingAvg >= 4.5 && cand.ratingCount >= 5 ? "good" : "neutral",
        }
      : { key: "reputation", text: "No reviews yet", tone: "neutral" },
  );

  const tier = verificationTier(cand.skill.quizPassed, cand.skill.endorsementCount);
  const verification = tier.value;
  if (tier.key !== "self") reasons.push({ key: "verification", text: tier.label, tone: "good" });

  const rate = cand.skill.ratePerHour;
  let price = 1;
  if (req.budget != null && rate > req.budget) {
    price = req.budget > 0 ? clamp01(1 - (rate - req.budget) / req.budget) : 0;
    reasons.push({ key: "price", text: `₹${rate - req.budget} over budget`, tone: "warn" });
  } else {
    reasons.push({ key: "price", text: rate === 0 ? "Free" : `₹${rate}/hr`, tone: rate === 0 ? "good" : "neutral" });
  }

  const boost = cand.ratingCount < NEWCOMER_REVIEW_THRESHOLD ? NEWCOMER_BOOST : 0;
  if (boost) reasons.push({ key: "boost", text: "New on J-Ease", tone: "neutral" });

  const components: Components = { skill, proximity, availability, reputation, verification, price };
  const weights = weightsFor(req.urgency);
  const raw = COMPONENT_KEYS.reduce((sum, k) => sum + weights[k] * components[k], 0) + boost;

  return {
    candidate: cand,
    score: Math.round(100 * clamp01(raw)),
    components,
    weights,
    boost,
    distanceKm: km,
    exactSkill,
    reasons,
  };
}

/**
 * Ranks providers for a request. A provider may appear with several skills
 * (exact and related); only their best-scoring skill is kept.
 */
export function rankCandidates(req: MatchRequest, candidates: Candidate[]): MatchResult[] {
  const best = new Map<string, MatchResult>();
  for (const cand of candidates) {
    const result = scoreCandidate(req, cand);
    if (!result) continue;
    const current = best.get(cand.userId);
    if (!current || result.score > current.score) best.set(cand.userId, result);
  }
  return [...best.values()].sort((a, b) => b.score - a.score || a.distanceKm - b.distanceKm);
}
