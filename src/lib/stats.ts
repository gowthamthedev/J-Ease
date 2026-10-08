import type { PrismaClient } from "@prisma/client";
import { computeTrust, type TrustInput } from "@/lib/reputation";
import { verificationTier } from "@/lib/verification";

/** A skill counts as verified once it passes the quiz or has 2+ endorsements. */
export const VERIFIED_THRESHOLD = 0.6;

/** Reads the inputs to a user's trust score and computes it, without saving. */
export async function trustFor(client: PrismaClient, userId: string) {
  const [ratings, completed, accepted, skills] = await Promise.all([
    // Only reviews for jobs this person did as the provider count toward trust.
    client.review.aggregate({
      where: { revieweeId: userId, request: { providerId: userId } },
      _sum: { rating: true },
      _count: { _all: true },
    }),
    client.serviceRequest.count({ where: { providerId: userId, status: "COMPLETED" } }),
    client.serviceRequest.count({ where: { providerId: userId, acceptedAt: { not: null } } }),
    client.userSkill.findMany({ where: { userId }, select: { quizPassed: true, endorsementCount: true } }),
  ]);

  const input: TrustInput = {
    ratingSum: ratings._sum.rating ?? 0,
    ratingCount: ratings._count._all,
    completed,
    accepted,
    verifiedSkills: skills.filter((s) => verificationTier(s.quizPassed, s.endorsementCount).value >= VERIFIED_THRESHOLD).length,
    totalSkills: skills.length,
  };
  return { input, ...computeTrust(input) };
}

/**
 * Recomputes a user's cached reputation fields from source data. Call after
 * reviews, completions, cancellations, quiz passes or endorsements.
 */
export async function recomputeUserStats(client: PrismaClient, userId: string) {
  const trust = await trustFor(client, userId);
  const { ratingSum, ratingCount, completed, accepted } = trust.input;
  await client.user.update({
    where: { id: userId },
    data: {
      ratingAvg: ratingCount ? ratingSum / ratingCount : 0,
      ratingCount,
      completedCount: completed,
      acceptedCount: accepted,
      trustScore: trust.score,
    },
  });
  return trust;
}
