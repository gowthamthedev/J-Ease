/**
 * Trust score (0–100). Pure functions only, so they can be unit tested and
 * shared by the app, the seed script and the tests.
 */

/** Rating everyone starts from before they have reviews. */
export const PRIOR_MEAN = 3.8;
/** How many "virtual" reviews the prior is worth. */
export const PRIOR_WEIGHT = 5;

export const TRUST_WEIGHTS = { rating: 0.55, completion: 0.2, verification: 0.15, experience: 0.1 } as const;

export type TrustInput = {
  ratingSum: number;
  ratingCount: number;
  completed: number;
  accepted: number;
  verifiedSkills: number;
  totalSkills: number;
};

export type TrustParts = Record<keyof typeof TRUST_WEIGHTS, number>;

/**
 * Bayesian average: pulls small samples toward the prior, so a single 5★
 * review can't outrank a long track record of 4.7★.
 */
export function bayesianRating(ratingSum: number, ratingCount: number): number {
  return (PRIOR_WEIGHT * PRIOR_MEAN + ratingSum) / (PRIOR_WEIGHT + ratingCount);
}

export function computeTrust(input: TrustInput): { score: number; parts: TrustParts; bayes: number } {
  const bayes = bayesianRating(input.ratingSum, input.ratingCount);
  const parts: TrustParts = {
    rating: clamp01((bayes - 1) / 4),
    // Benefit of the doubt until someone has accepted a job.
    completion: input.accepted > 0 ? clamp01(input.completed / input.accepted) : 0.8,
    verification: input.totalSkills > 0 ? clamp01(input.verifiedSkills / input.totalSkills) : 0,
    // Diminishing returns: 50 jobs is treated as "fully experienced".
    experience: clamp01(Math.log10(1 + input.completed) / Math.log10(51)),
  };
  const score =
    100 *
    (TRUST_WEIGHTS.rating * parts.rating +
      TRUST_WEIGHTS.completion * parts.completion +
      TRUST_WEIGHTS.verification * parts.verification +
      TRUST_WEIGHTS.experience * parts.experience);
  return { score: Math.round(score * 10) / 10, parts, bayes };
}

export function clamp01(n: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
}
