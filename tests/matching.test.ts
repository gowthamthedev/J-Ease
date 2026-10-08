import { describe, expect, it } from "vitest";
import {
  COMPONENT_KEYS,
  DEFAULT_WEIGHTS,
  URGENT_WEIGHTS,
  rankCandidates,
  scoreCandidate,
  type Candidate,
  type MatchRequest,
} from "@/lib/matching";

const PEELAMEDU = { lat: 11.03, lng: 77.015 };
const SATURDAY = new Date(2026, 9, 10); // 10 Oct 2026 is a Saturday
const SAT_MORNING = { dayOfWeek: 6, startMin: 420, endMin: 720 };
const WEEKDAY_EVENINGS = [1, 2, 3, 4, 5].map((d) => ({ dayOfWeek: d, startMin: 1020, endMin: 1260 }));

const request = (over: Partial<MatchRequest> = {}): MatchRequest => ({
  skillId: "guitar",
  ...PEELAMEDU,
  mode: "IN_PERSON",
  preferredDate: SATURDAY,
  startMin: 600,
  durationMin: 60,
  budget: 300,
  urgency: "NORMAL",
  seekerId: "seeker",
  ...over,
});

let seq = 0;
const candidate = (over: Partial<Omit<Candidate, "skill">> & { skill?: Partial<Candidate["skill"]> } = {}): Candidate => {
  const id = over.userId ?? `p${++seq}`;
  return {
    userId: id,
    name: `Provider ${id}`,
    headline: "",
    locality: "Peelamedu",
    lat: PEELAMEDU.lat + 0.01,
    lng: PEELAMEDU.lng,
    radiusKm: 10,
    mode: "BOTH",
    trustScore: 75,
    ratingAvg: 4.6,
    ratingCount: 10,
    completedCount: 10,
    slots: [SAT_MORNING],
    ...over,
    skill: {
      userSkillId: `${id}-guitar`,
      skillId: "guitar",
      name: "Guitar",
      category: "Music",
      level: 4,
      ratePerHour: 250,
      description: "Chords and strumming",
      quizPassed: false,
      endorsementCount: 0,
      ...over.skill,
    },
  };
};

describe("scoreCandidate", () => {
  it("prefers a close, available, verified provider over a far, busy one", () => {
    const good = scoreCandidate(request(), candidate({ skill: { quizPassed: true, endorsementCount: 3 } }))!;
    const poor = scoreCandidate(
      request(),
      candidate({ lat: PEELAMEDU.lat, lng: PEELAMEDU.lng - 0.11, radiusKm: 20, slots: WEEKDAY_EVENINGS }),
    )!;
    expect(good.score).toBeGreaterThan(poor.score);
    expect(good.components.availability).toBe(1);
    expect(poor.components.availability).toBe(0);
  });

  it("ignores distance for online requests", () => {
    const far = candidate({ lat: PEELAMEDU.lat + 0.3, radiusKm: 1 });
    const result = scoreCandidate(request({ mode: "ONLINE" }), far)!;
    expect(result).not.toBeNull();
    expect(result.components.proximity).toBe(1);
  });

  it("excludes providers outside their own travel radius", () => {
    const far = candidate({ lat: PEELAMEDU.lat, lng: PEELAMEDU.lng - 0.1, radiusKm: 5 }); // ~11 km
    expect(scoreCandidate(request(), far)).toBeNull();
  });

  it("in search, the seeker's distance limit decides and the helper's radius only warns", () => {
    const far = candidate({ lat: PEELAMEDU.lat, lng: PEELAMEDU.lng - 0.1, radiusKm: 5 }); // ~11 km
    const near = candidate({ radiusKm: 5 });
    const browse = (maxKm: number) => request({ seekerTravels: true, maxKm });
    expect(scoreCandidate(browse(8), far)).toBeNull();
    const found = scoreCandidate(browse(15), far)!;
    expect(found).not.toBeNull();
    expect(found.reasons.some((r) => r.text.startsWith("Usually travels up to"))).toBe(true);
    expect(found.score).toBeLessThan(scoreCandidate(browse(15), near)!.score);
  });

  it("excludes the seeker and incompatible modes", () => {
    expect(scoreCandidate(request(), candidate({ userId: "seeker" }))).toBeNull();
    expect(scoreCandidate(request(), candidate({ mode: "ONLINE" }))).toBeNull();
    expect(scoreCandidate(request({ mode: "ONLINE" }), candidate({ mode: "IN_PERSON" }))).toBeNull();
  });

  it("lowers the price component when over budget and explains why", () => {
    const pricey = scoreCandidate(request(), candidate({ skill: { ratePerHour: 450 } }))!;
    expect(pricey.components.price).toBeCloseTo(0.5);
    expect(pricey.reasons.some((r) => r.text === "₹150 over budget")).toBe(true);
    expect(scoreCandidate(request({ budget: null }), candidate({ skill: { ratePerHour: 450 } }))!.components.price).toBe(1);
  });

  it("scores partial availability between zero and one", () => {
    const result = scoreCandidate(request({ startMin: 690 }), candidate())!; // 11:30–12:30, free until 12
    expect(result.components.availability).toBeCloseTo(0.5);
  });

  it("uses urgent weights for HIGH urgency and keeps scores within 0–100", () => {
    const c = candidate();
    const normal = scoreCandidate(request(), c)!;
    const urgent = scoreCandidate(request({ urgency: "HIGH" }), c)!;
    expect(normal.weights).toEqual(DEFAULT_WEIGHTS);
    expect(urgent.weights).toEqual(URGENT_WEIGHTS);
    for (const r of [normal, urgent]) {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
      for (const k of COMPONENT_KEYS) expect(r.components[k]).toBeGreaterThanOrEqual(0);
    }
  });

  it("weights sum to one", () => {
    for (const w of [DEFAULT_WEIGHTS, URGENT_WEIGHTS]) {
      expect(COMPONENT_KEYS.reduce((s, k) => s + w[k], 0)).toBeCloseTo(1);
    }
  });

  it("gives newcomers a small boost", () => {
    const veteran = scoreCandidate(request(), candidate({ ratingCount: 10 }))!;
    const newcomer = scoreCandidate(request(), candidate({ ratingCount: 0 }))!;
    expect(newcomer.boost).toBeGreaterThan(0);
    expect(veteran.boost).toBe(0);
  });

  it("scores related skills below exact ones", () => {
    const exact = scoreCandidate(request(), candidate())!;
    const related = scoreCandidate(request(), candidate({ skill: { skillId: "keyboard", name: "Keyboard" } }))!;
    expect(related.components.skill).toBeLessThan(exact.components.skill);
    expect(related.exactSkill).toBe(false);
  });
});

describe("rankCandidates", () => {
  it("keeps each provider's best skill and sorts by score", () => {
    const strong = candidate({ userId: "strong", skill: { level: 5, quizPassed: true, endorsementCount: 2 } });
    const weak = candidate({ userId: "weak", slots: [], trustScore: 40 });
    const strongRelated = candidate({ userId: "strong", skill: { skillId: "keyboard", name: "Keyboard" } });
    const ranked = rankCandidates(request(), [weak, strongRelated, strong]);
    expect(ranked.map((r) => r.candidate.userId)).toEqual(["strong", "weak"]);
    expect(ranked[0].exactSkill).toBe(true);
  });
});
