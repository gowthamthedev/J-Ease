import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { blocksToSlots } from "../src/lib/availability";
import { findLocality } from "../src/lib/geo";
import { REVIEW_TAGS } from "../src/lib/constants";
import { nextWeekday } from "../src/lib/demoRequest";
import { recomputeUserStats } from "../src/lib/stats";
import { QUIZZES } from "./data/quizzes";
import { SKILLS } from "./data/skills";
import { DEMO_PASSWORD, USERS, emailFor, type UserSeed } from "./data/users";

const db = new PrismaClient();

// Small deterministic PRNG so every reset produces identical data.
function makeRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = makeRandom(2026);
const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
const between = (min: number, max: number) => min + rand() * (max - min);
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

const COMMENTS: Record<number, string[]> = {
  5: [
    "Explained {skill} so clearly. Booking again next week.",
    "On time, patient and genuinely knows {skill}. Ten on ten.",
    "Went way beyond the hour we agreed. Super helpful.",
    "Exactly what I needed. Friendly and very practical.",
    "Best {skill} help I've found in Kovai so far.",
    "Came prepared and had a plan for the session. Loved it.",
  ],
  4: [
    "Good session, learnt a lot. Started a few minutes late.",
    "Solid {skill} knowledge. Would like a bit more practice time.",
    "Helpful and polite. Pricing is fair.",
    "Did a good job, communication could be quicker.",
  ],
  3: ["Okay overall. The session felt a little rushed.", "Knows the subject but wasn't very well prepared."],
  2: ["Came late and we couldn't finish what we planned."],
};

const SEEKER_COMMENTS = [
  "Clear about what they needed and paid on time.",
  "Very easy to coordinate with.",
  "Friendly and ready on time. Happy to help again.",
];

const TITLE_TEMPLATES = ["{skill} session", "Need help with {skill}", "{skill} for a beginner", "Quick {skill} help"];

function jitter(base: number) {
  return base + between(-0.0027, 0.0027);
}

function tagsFor(rating: number) {
  if (rating < 4) return "";
  const count = rating === 5 ? 2 : 1;
  const shuffled = [...REVIEW_TAGS].sort(() => rand() - 0.5);
  return shuffled.slice(0, count).join(",");
}

async function clearAll() {
  await db.notification.deleteMany();
  await db.quizAttempt.deleteMany();
  await db.quizQuestion.deleteMany();
  await db.endorsement.deleteMany();
  await db.review.deleteMany();
  await db.message.deleteMany();
  await db.match.deleteMany();
  await db.serviceRequest.deleteMany();
  await db.availability.deleteMany();
  await db.userSkill.deleteMany();
  await db.skill.deleteMany();
  await db.user.deleteMany();
}

async function main() {
  // This wipes everything and loads fake people. Never let it touch real users.
  if ((process.env.DATABASE_URL ?? "").includes("prod")) {
    throw new Error("Refusing to load demo data into the production database. Use `npm run prod:setup` instead.");
  }
  // WAL avoids a full disk sync on every insert, which makes seeding much faster.
  await db.$queryRawUnsafe("PRAGMA journal_mode = WAL");
  await db.$queryRawUnsafe("PRAGMA synchronous = NORMAL");
  await clearAll();

  const skillIds = new Map<string, string>();
  const skillNames = new Map<string, string>();
  for (const s of SKILLS) {
    const row = await db.skill.create({
      data: { slug: s.slug, name: s.name, category: s.category, synonyms: s.synonyms.join(",") },
    });
    skillIds.set(s.slug, row.id);
    skillNames.set(s.slug, s.name);
  }

  for (const [slug, questions] of Object.entries(QUIZZES)) {
    await db.quizQuestion.createMany({
      data: questions.map((q) => ({
        skillId: skillIds.get(slug)!,
        question: q.question,
        options: JSON.stringify(q.options),
        answerIndex: q.answer,
      })),
    });
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const userIds = new Map<string, string>();
  const userSkillIds = new Map<string, string>(); // `${userKey}:${slug}`
  const coords = new Map<string, { lat: number; lng: number }>();

  for (const u of USERS) {
    const loc = findLocality(u.locality);
    if (!loc) throw new Error(`Unknown locality ${u.locality}`);
    const point = { lat: jitter(loc.lat), lng: jitter(loc.lng) };
    coords.set(u.key, point);
    const user = await db.user.create({
      data: {
        name: u.name,
        email: emailFor(u.key),
        passwordHash,
        headline: u.headline,
        bio: u.bio,
        locality: u.locality,
        ...point,
        radiusKm: u.radiusKm,
        mode: u.mode,
        onboarded: true,
        createdAt: daysAgo(between(160, 400)),
        availability: { create: blocksToSlots(u.availability) },
      },
    });
    userIds.set(u.key, user.id);
    for (const s of u.skills) {
      const us = await db.userSkill.create({
        data: {
          userId: user.id,
          skillId: skillIds.get(s.slug)!,
          level: s.level,
          ratePerHour: s.rate,
          yearsExp: s.years,
          description: s.description,
          quizPassed: !!s.quizPassed,
          verifiedAt: s.quizPassed ? daysAgo(between(10, 90)) : null,
        },
      });
      userSkillIds.set(`${u.key}:${s.slug}`, us.id);
    }
  }

  // Priya is kept out of random history so her demo story stays clean.
  const seekerPool = USERS.filter((u) => u.key !== "priya");

  async function completedJob(opts: {
    seeker: UserSeed;
    provider: UserSeed;
    slug: string;
    rating: number;
    ageDays: number;
  }) {
    const { seeker, provider, slug, rating, ageDays } = opts;
    const at = coords.get(seeker.key)!;
    const skillName = skillNames.get(slug)!;
    const created = daysAgo(ageDays);
    const request = await db.serviceRequest.create({
      data: {
        seekerId: userIds.get(seeker.key)!,
        providerId: userIds.get(provider.key)!,
        skillId: skillIds.get(slug)!,
        title: pick(TITLE_TEMPLATES).replace("{skill}", skillName),
        locality: seeker.locality,
        ...at,
        mode: provider.mode === "ONLINE" ? "ONLINE" : "IN_PERSON",
        status: "COMPLETED",
        createdAt: created,
        acceptedAt: new Date(created.getTime() + 3_600_000 * between(1, 20)),
        completedAt: new Date(created.getTime() + 86_400_000 * between(1, 6)),
        matches: {
          create: {
            providerId: userIds.get(provider.key)!,
            score: Math.round(between(62, 94)),
            initiatedBy: rand() < 0.8 ? "SEEKER" : "PROVIDER",
            status: "ACCEPTED",
            createdAt: created,
          },
        },
      },
    });
    await db.review.create({
      data: {
        requestId: request.id,
        reviewerId: userIds.get(seeker.key)!,
        revieweeId: userIds.get(provider.key)!,
        rating,
        tags: tagsFor(rating),
        comment: pick(COMMENTS[rating] ?? COMMENTS[4]).replace("{skill}", skillName.toLowerCase()),
        createdAt: request.completedAt!,
      },
    });
    // Past jobs are fully reviewed both ways, so nobody starts the demo with stale
    // "leave a review" reminders. The random draws are kept exactly as before so
    // the rest of the generated history (and the demo ranking) doesn't shift.
    const variedReply = rand() < 0.7;
    await db.review.create({
      data: {
        requestId: request.id,
        reviewerId: userIds.get(provider.key)!,
        revieweeId: userIds.get(seeker.key)!,
        rating: variedReply ? (rand() < 0.8 ? 5 : 4) : 5,
        comment: variedReply ? pick(SEEKER_COMMENTS) : SEEKER_COMMENTS[2],
        createdAt: request.completedAt!,
      },
    });
    const userSkillId = userSkillIds.get(`${provider.key}:${slug}`);
    if (rating === 5 && userSkillId && rand() < 0.4) {
      const exists = await db.endorsement.findUnique({
        where: { userSkillId_endorserId: { userSkillId, endorserId: userIds.get(seeker.key)! } },
      });
      if (!exists) {
        await db.endorsement.create({
          data: { userSkillId, endorserId: userIds.get(seeker.key)!, requestId: request.id, createdAt: request.completedAt! },
        });
      }
    }
  }

  for (const provider of USERS) {
    if (!provider.ratings?.length) continue;
    const others = seekerPool.filter((s) => s.key !== provider.key);
    for (const rating of provider.ratings) {
      // Most past jobs are for the provider's headline skill.
      const skill = rand() < 0.75 || provider.skills.length === 1 ? provider.skills[0] : pick(provider.skills.slice(1));
      await completedJob({ seeker: pick(others), provider, slug: skill.slug, rating, ageDays: between(6, 180) });
    }
    for (let i = 0; i < (provider.dropped ?? 0); i++) {
      const seeker = pick(others);
      const created = daysAgo(between(10, 120));
      await db.serviceRequest.create({
        data: {
          seekerId: userIds.get(seeker.key)!,
          providerId: userIds.get(provider.key)!,
          skillId: skillIds.get(provider.skills[0].slug)!,
          title: `${skillNames.get(provider.skills[0].slug)} visit`,
          locality: seeker.locality,
          ...coords.get(seeker.key)!,
          status: "CANCELLED",
          createdAt: created,
          acceptedAt: new Date(created.getTime() + 7_200_000),
        },
      });
    }
  }

  // Priya's one earlier booking, used by "people who booked X also booked Y".
  const byKey = (k: string) => USERS.find((u) => u.key === k)!;
  await completedJob({ seeker: byKey("priya"), provider: byKey("lakshmi"), slug: "resume-review", rating: 5, ageDays: 21 });

  // Endorsement totals on each skill.
  const endorsementCounts = await db.endorsement.groupBy({ by: ["userSkillId"], _count: { _all: true } });
  for (const row of endorsementCounts) {
    await db.userSkill.update({ where: { id: row.userSkillId }, data: { endorsementCount: row._count._all } });
  }

  // Cached reputation counters and trust score on each user.
  for (const id of userIds.values()) await recomputeUserStats(db, id);

  // Open requests waiting for providers (feeds provider recommendations).
  const openRequests: { seeker: string; slug: string; title: string; description: string; dow: number; start: number; budget?: number; urgency?: string }[] = [
    { seeker: "nandhini", slug: "tailoring", title: "Blouse alteration before a wedding", description: "Two silk blouses need fitting changes by Friday.", dow: 3, start: 14 * 60, budget: 400, urgency: "HIGH" },
    { seeker: "hari", slug: "tailoring", title: "Stitch two cotton kurtas", description: "I have the fabric, need them stitched in two weeks.", dow: 4, start: 15 * 60, budget: 600 },
    { seeker: "senthil", slug: "web-dev", title: "Simple website for my stationery shop", description: "One page with products, timings and a WhatsApp button.", dow: 6, start: 15 * 60, budget: 2000 },
    { seeker: "nandhini", slug: "mathematics", title: "Maths tuition for my Class 10 son", description: "Weekend tuition before board exams, mainly algebra and geometry.", dow: 6, start: 9 * 60, budget: 350 },
    { seeker: "hari", slug: "interview-prep", title: "Mock HR interview before internships", description: "Want two mock rounds with honest feedback.", dow: 3, start: 18 * 60, budget: 300 },
    { seeker: "senthil", slug: "electrical", title: "Ceiling fan making noise", description: "Fan in the shop wobbles and hums. Needs a check.", dow: 2, start: 10 * 60, urgency: "HIGH" },
    { seeker: "senthil", slug: "guitar", title: "Guitar basics on weekends", description: "Always wanted to learn. Complete beginner, have my own guitar.", dow: 0, start: 9 * 60, budget: 300 },
    { seeker: "pooja", slug: "photography", title: "Photos for my mehendi portfolio", description: "Need clean close-up shots of 10 designs.", dow: 0, start: 16 * 60, budget: 800 },
  ];
  for (const r of openRequests) {
    const seeker = byKey(r.seeker);
    await db.serviceRequest.create({
      data: {
        seekerId: userIds.get(r.seeker)!,
        skillId: skillIds.get(r.slug)!,
        title: r.title,
        description: r.description,
        locality: seeker.locality,
        ...coords.get(r.seeker)!,
        preferredDate: nextWeekday(r.dow),
        startMin: r.start,
        durationMin: 60,
        budget: r.budget,
        urgency: r.urgency ?? "NORMAL",
        createdAt: daysAgo(between(0.2, 3)),
      },
    });
  }

  const counts = {
    users: await db.user.count(),
    skills: await db.skill.count(),
    requests: await db.serviceRequest.count(),
    reviews: await db.review.count(),
    endorsements: await db.endorsement.count(),
    quizQuestions: await db.quizQuestion.count(),
  };
  console.log("Seeded J-Ease demo data:", counts);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
