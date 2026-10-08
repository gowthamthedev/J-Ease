/**
 * Production seed: adds or updates the skills catalog and quiz questions only.
 * Safe to re-run on a live database. It never deletes users or their data.
 */
import { PrismaClient } from "@prisma/client";
import { QUIZZES } from "./data/quizzes";
import { SKILLS } from "./data/skills";

const db = new PrismaClient();

async function main() {
  // SQLite only (the laptop database). Postgres on Vercel needs nothing here.
  if ((process.env.DATABASE_URL ?? "").startsWith("file:")) await db.$queryRawUnsafe("PRAGMA journal_mode = WAL");

  for (const s of SKILLS) {
    await db.skill.upsert({
      where: { slug: s.slug },
      create: { slug: s.slug, name: s.name, category: s.category, synonyms: s.synonyms.join(",") },
      update: { name: s.name, category: s.category, synonyms: s.synonyms.join(",") },
    });
  }

  let added = 0;
  for (const [slug, questions] of Object.entries(QUIZZES)) {
    const skill = await db.skill.findUniqueOrThrow({ where: { slug } });
    if ((await db.quizQuestion.count({ where: { skillId: skill.id } })) > 0) continue;
    await db.quizQuestion.createMany({
      data: questions.map((q) => ({ skillId: skill.id, question: q.question, options: JSON.stringify(q.options), answerIndex: q.answer })),
    });
    added += questions.length;
  }

  console.log("Catalog ready:", {
    skills: await db.skill.count(),
    quizQuestions: await db.quizQuestion.count(),
    newQuizQuestions: added,
    users: await db.user.count(),
  });
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
