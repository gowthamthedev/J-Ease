import type { Prisma, PrismaClient } from "@prisma/client";
import { USER_MODES, type UserMode } from "@/lib/constants";
import type { Candidate } from "@/lib/matching";

const asMode = (m: string): UserMode => ((USER_MODES as readonly string[]).includes(m) ? (m as UserMode) : "BOTH");

async function query(client: PrismaClient, where: Prisma.UserSkillWhereInput, excludeUserId?: string | null) {
  const rows = await client.userSkill.findMany({
    where: { ...where, user: { onboarded: true, ...(excludeUserId ? { id: { not: excludeUserId } } : {}) } },
    include: { skill: true, user: { include: { availability: true } } },
  });

  return rows.map(
    ({ user, skill: s, ...us }): Candidate => ({
      userId: user.id,
      name: user.name,
      avatarVersion: user.avatarVersion,
      headline: user.headline,
      locality: user.locality,
      lat: user.lat,
      lng: user.lng,
      radiusKm: user.radiusKm,
      mode: asMode(user.mode),
      trustScore: user.trustScore,
      ratingAvg: user.ratingAvg,
      ratingCount: user.ratingCount,
      completedCount: user.completedCount,
      slots: user.availability.map(({ dayOfWeek, startMin, endMin }) => ({ dayOfWeek, startMin, endMin })),
      skill: {
        userSkillId: us.id,
        skillId: s.id,
        name: s.name,
        category: s.category,
        level: us.level,
        ratePerHour: us.ratePerHour,
        description: us.description,
        quizPassed: us.quizPassed,
        endorsementCount: us.endorsementCount,
      },
    }),
  );
}

/**
 * Every onboarded provider offering the requested skill or a related skill
 * in the same category, shaped for the matching engine.
 */
export async function loadCandidates(
  client: PrismaClient,
  { skillId, excludeUserId }: { skillId: string; excludeUserId?: string | null },
): Promise<Candidate[]> {
  const skill = await client.skill.findUnique({ where: { id: skillId }, select: { category: true } });
  if (!skill) return [];
  return query(client, { skill: { category: skill.category } }, excludeUserId);
}

/** Providers offering exactly one of the given skills (used by search). */
export async function loadCandidatesForSkills(
  client: PrismaClient,
  { skillIds, excludeUserId }: { skillIds: string[]; excludeUserId?: string | null },
): Promise<Candidate[]> {
  if (skillIds.length === 0) return [];
  return query(client, { skillId: { in: skillIds } }, excludeUserId);
}
