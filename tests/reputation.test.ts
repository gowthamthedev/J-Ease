import { describe, expect, it } from "vitest";
import { PRIOR_MEAN, bayesianRating, computeTrust, type TrustInput } from "@/lib/reputation";

const base: TrustInput = { ratingSum: 0, ratingCount: 0, completed: 0, accepted: 0, verifiedSkills: 0, totalSkills: 1 };
const withRatings = (ratings: number[], extra: Partial<TrustInput> = {}): TrustInput => ({
  ...base,
  ratingSum: ratings.reduce((a, b) => a + b, 0),
  ratingCount: ratings.length,
  completed: ratings.length,
  accepted: ratings.length,
  ...extra,
});

describe("bayesianRating", () => {
  it("equals the prior with no reviews", () => {
    expect(bayesianRating(0, 0)).toBe(PRIOR_MEAN);
  });

  it("moves toward the true average as reviews pile up", () => {
    const few = bayesianRating(5, 1);
    const many = bayesianRating(5 * 100, 100);
    expect(few).toBeLessThan(many);
    expect(many).toBeGreaterThan(4.9);
  });
});

describe("computeTrust", () => {
  it("ranks one 5★ review below forty reviews averaging 4.7★", () => {
    const single = computeTrust(withRatings([5]));
    const forty = computeTrust(withRatings([...Array(28).fill(5), ...Array(12).fill(4)]));
    expect(single.score).toBeLessThan(forty.score);
  });

  it("gives a brand-new user a middling score, not zero", () => {
    const fresh = computeTrust(base);
    expect(fresh.score).toBeGreaterThan(40);
    expect(fresh.score).toBeLessThan(60);
  });

  it("is monotonic in rating for the same review count", () => {
    const scores = [2, 3, 4, 5].map((r) => computeTrust(withRatings(Array(10).fill(r))).score);
    expect([...scores].sort((a, b) => a - b)).toEqual(scores);
    expect(new Set(scores).size).toBe(4);
  });

  it("rewards verified skills and penalises dropped jobs", () => {
    const ratings = Array(10).fill(5);
    const plain = computeTrust(withRatings(ratings));
    expect(computeTrust(withRatings(ratings, { verifiedSkills: 1 })).score).toBeGreaterThan(plain.score);
    expect(computeTrust(withRatings(ratings, { accepted: 15 })).score).toBeLessThan(plain.score);
  });

  it("stays within 0–100", () => {
    const best = computeTrust(withRatings(Array(200).fill(5), { verifiedSkills: 1 }));
    const worst = computeTrust(withRatings(Array(200).fill(1), { accepted: 400 }));
    expect(best.score).toBeLessThanOrEqual(100);
    expect(worst.score).toBeGreaterThanOrEqual(0);
  });
});
