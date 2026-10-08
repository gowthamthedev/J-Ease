import { randomBytes, randomUUID } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { blocksToSlots } from "../../src/lib/availability";
import { nextWeekday } from "../../src/lib/demoRequest";
import { computeTrust } from "../../src/lib/reputation";
import { recomputeUserStats } from "../../src/lib/stats";
import { verificationTier } from "../../src/lib/verification";
import type { ShowcasePlan } from "./plan";

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY);

async function inChunks<T>(rows: T[], write: (chunk: T[]) => Promise<unknown>, size = 400) {
  for (let i = 0; i < rows.length; i += size) await write(rows.slice(i, i + size));
}

/**
 * Replaces all showcase (isSample) data with the given plan. Real users are never deleted;
 * anything that involved a previous showcase profile is removed with it.
 */
export async function loadShowcase(db: PrismaClient, plan: ShowcasePlan) {
  // 1. Remove the previous showcase set.
  const previous = (await db.user.findMany({ where: { isSample: true }, select: { id: true } })).map((u) => u.id);
  if (previous.length) {
    await db.serviceRequest.deleteMany({ where: { OR: [{ seekerId: { in: previous } }, { providerId: { in: previous } }] } });
    await db.user.deleteMany({ where: { id: { in: previous } } });
  }

  const skills = new Map((await db.skill.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id]));
  const missing = [...new Set(plan.users.flatMap((u) => u.skills.map((s) => s.slug)))].filter((slug) => !skills.has(slug));
  if (missing.length) throw new Error(`Skills catalog is missing ${missing.length} skills (e.g. ${missing[0]}). Load the catalog first.`);

  // Nobody can log in as a showcase profile: one random, discarded password.
  const passwordHash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
  const userId = new Map(plan.users.map((u) => [u.key, randomUUID()]));
  const id = (key: string) => userId.get(key)!;

  // 2. Work out endorsements and reputation in memory (mirrors src/lib/stats.ts).
  const endorsementCount = new Map<string, number>();
  for (const j of plan.jobs) if (j.endorse) endorsementCount.set(`${j.provider}:${j.slug}`, (endorsementCount.get(`${j.provider}:${j.slug}`) ?? 0) + 1);

  const users: Prisma.UserCreateManyInput[] = plan.users.map((u) => {
    const asProvider = plan.jobs.filter((j) => j.provider === u.key);
    const ratingSum = asProvider.reduce((s, j) => s + j.rating, 0);
    const completed = asProvider.length;
    const accepted = completed + plan.dropped.filter((d) => d.provider === u.key).length;
    const verifiedSkills = u.skills.filter((s) => verificationTier(s.quizPassed, endorsementCount.get(`${u.key}:${s.slug}`) ?? 0).value >= 0.6).length;
    const trust = computeTrust({ ratingSum, ratingCount: completed, completed, accepted, verifiedSkills, totalSkills: u.skills.length });
    return {
      id: id(u.key),
      name: u.name,
      email: u.email,
      passwordHash,
      headline: u.headline,
      bio: u.bio,
      locality: u.locality,
      lat: u.lat,
      lng: u.lng,
      radiusKm: u.radiusKm,
      mode: u.mode,
      onboarded: true,
      isSample: true,
      trustScore: trust.score,
      ratingAvg: completed ? ratingSum / completed : 0,
      ratingCount: completed,
      completedCount: completed,
      acceptedCount: accepted,
      createdAt: ago(u.createdDaysAgo),
    };
  });

  const userSkillId = new Map<string, string>();
  const userSkills: Prisma.UserSkillCreateManyInput[] = plan.users.flatMap((u) =>
    u.skills.map((s) => {
      const usId = randomUUID();
      userSkillId.set(`${u.key}:${s.slug}`, usId);
      return {
        id: usId,
        userId: id(u.key),
        skillId: skills.get(s.slug)!,
        level: s.level,
        ratePerHour: s.rate,
        yearsExp: s.years,
        description: s.description,
        quizPassed: s.quizPassed,
        verifiedAt: s.quizPassed ? ago(20) : null,
        endorsementCount: endorsementCount.get(`${u.key}:${s.slug}`) ?? 0,
      };
    }),
  );

  const availability: Prisma.AvailabilityCreateManyInput[] = plan.users.flatMap((u) =>
    blocksToSlots(u.availability).map((slot) => ({ ...slot, userId: id(u.key) })),
  );

  const userByKey = new Map(plan.users.map((u) => [u.key, u]));
  const requests: Prisma.ServiceRequestCreateManyInput[] = [];
  const matches: Prisma.MatchCreateManyInput[] = [];
  const reviews: Prisma.ReviewCreateManyInput[] = [];
  const endorsements: Prisma.EndorsementCreateManyInput[] = [];

  for (const j of plan.jobs) {
    const seeker = userByKey.get(j.seeker)!;
    const provider = userByKey.get(j.provider)!;
    const requestId = randomUUID();
    const created = ago(j.ageDays);
    const completedAt = new Date(created.getTime() + 2 * DAY);
    requests.push({
      id: requestId,
      seekerId: id(j.seeker),
      providerId: id(j.provider),
      skillId: skills.get(j.slug)!,
      title: j.title,
      locality: seeker.locality,
      lat: seeker.lat,
      lng: seeker.lng,
      mode: provider.mode === "ONLINE" ? "ONLINE" : "IN_PERSON",
      status: "COMPLETED",
      createdAt: created,
      acceptedAt: new Date(created.getTime() + 3 * 3_600_000),
      completedAt,
    });
    matches.push({ requestId, providerId: id(j.provider), score: 70 + (j.rating - 3) * 8, initiatedBy: "SEEKER", status: "ACCEPTED", createdAt: created });
    reviews.push(
      { requestId, reviewerId: id(j.seeker), revieweeId: id(j.provider), rating: j.rating, tags: j.tags, comment: j.comment, createdAt: completedAt },
      { requestId, reviewerId: id(j.provider), revieweeId: id(j.seeker), rating: j.reply.rating, comment: j.reply.comment, createdAt: completedAt },
    );
    if (j.endorse) {
      endorsements.push({ userSkillId: userSkillId.get(`${j.provider}:${j.slug}`)!, endorserId: id(j.seeker), requestId, createdAt: completedAt });
    }
  }

  for (const d of plan.dropped) {
    const seeker = userByKey.get(d.seeker)!;
    const created = ago(d.ageDays);
    requests.push({
      id: randomUUID(),
      seekerId: id(d.seeker),
      providerId: id(d.provider),
      skillId: skills.get(d.slug)!,
      title: "Visit request",
      locality: seeker.locality,
      lat: seeker.lat,
      lng: seeker.lng,
      status: "CANCELLED",
      createdAt: created,
      acceptedAt: new Date(created.getTime() + 2 * 3_600_000),
    });
  }

  for (const r of plan.openRequests) {
    const seeker = userByKey.get(r.seeker)!;
    requests.push({
      id: randomUUID(),
      seekerId: id(r.seeker),
      skillId: skills.get(r.slug)!,
      title: r.title,
      description: r.description,
      locality: seeker.locality,
      lat: seeker.lat,
      lng: seeker.lng,
      mode: r.mode,
      preferredDate: nextWeekday(r.dow),
      startMin: r.startMin,
      durationMin: 60,
      budget: r.budget,
      urgency: r.urgency,
      status: "OPEN",
      createdAt: ago(r.ageDays),
    });
  }

  // Endorsements are unique per (skill, endorser): keep the first.
  const seenEndorsement = new Set<string>();
  const uniqueEndorsements = endorsements.filter((e) => {
    const k = `${e.userSkillId}:${e.endorserId}`;
    return seenEndorsement.has(k) ? false : (seenEndorsement.add(k), true);
  });

  // 3. Bulk insert.
  await inChunks(users, (c) => db.user.createMany({ data: c }));
  await inChunks(userSkills, (c) => db.userSkill.createMany({ data: c }));
  await inChunks(availability, (c) => db.availability.createMany({ data: c }));
  await inChunks(requests, (c) => db.serviceRequest.createMany({ data: c }));
  await inChunks(matches, (c) => db.match.createMany({ data: c }));
  await inChunks(reviews, (c) => db.review.createMany({ data: c }));
  await inChunks(uniqueEndorsements, (c) => db.endorsement.createMany({ data: c }));

  // Endorsement counts must match the rows actually kept.
  const kept = new Map<string, number>();
  for (const e of uniqueEndorsements) kept.set(e.userSkillId, (kept.get(e.userSkillId) ?? 0) + 1);
  const changed = userSkills.filter((us) => (kept.get(us.id!) ?? 0) !== us.endorsementCount);
  for (const us of changed) await db.userSkill.update({ where: { id: us.id! }, data: { endorsementCount: kept.get(us.id!) ?? 0 } });

  // 4. Real users who had dealings with the old showcase set get fresh stats.
  const realUsers = await db.user.findMany({ where: { isSample: false }, select: { id: true } });
  for (const u of realUsers) await recomputeUserStats(db, u.id);

  return {
    showcaseUsers: users.length,
    skillsOffered: userSkills.length,
    completedJobs: plan.jobs.length,
    openRequests: plan.openRequests.length,
    reviews: reviews.length,
    endorsements: uniqueEndorsements.length,
    realUsersRefreshed: realUsers.length,
  };
}
