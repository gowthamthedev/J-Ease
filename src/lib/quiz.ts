import "server-only";
import { QUIZ_COOLDOWN_MS, QUIZ_LENGTH } from "@/lib/constants";
import { db } from "@/lib/db";

export type QuizQuestionView = { id: string; question: string; options: string[] };
export type GradedQuestion = QuizQuestionView & { chosen: number | null; answer: number; correct: boolean };

/** Skill ids that have enough questions for a quiz. */
export async function quizSkillIds(): Promise<Set<string>> {
  const rows = await db.quizQuestion.groupBy({ by: ["skillId"], _count: { _all: true } });
  return new Set(rows.filter((r) => r._count._all >= QUIZ_LENGTH).map((r) => r.skillId));
}

/** A random set of questions for one attempt, without the answers. */
export async function drawQuiz(skillId: string): Promise<QuizQuestionView[]> {
  const bank = await db.quizQuestion.findMany({ where: { skillId }, select: { id: true, question: true, options: true } });
  // Fisher–Yates shuffle, then take the first QUIZ_LENGTH.
  for (let i = bank.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bank[i], bank[j]] = [bank[j], bank[i]];
  }
  return bank.slice(0, QUIZ_LENGTH).map((q) => ({ ...q, options: JSON.parse(q.options) as string[] }));
}

/** Grades answers against the stored key. Returns null if the question set is invalid. */
export async function gradeQuiz(skillId: string, answers: Map<string, number | null>): Promise<GradedQuestion[] | null> {
  const ids = [...answers.keys()];
  if (ids.length !== QUIZ_LENGTH || new Set(ids).size !== QUIZ_LENGTH) return null;
  const rows = await db.quizQuestion.findMany({ where: { id: { in: ids }, skillId } });
  if (rows.length !== QUIZ_LENGTH) return null;
  return ids.map((id) => {
    const q = rows.find((r) => r.id === id)!;
    const chosen = answers.get(id) ?? null;
    return {
      id,
      question: q.question,
      options: JSON.parse(q.options) as string[],
      chosen,
      answer: q.answerIndex,
      correct: chosen === q.answerIndex,
    };
  });
}

/** Milliseconds left before another attempt is allowed (0 if none). */
export async function cooldownLeft(userSkillId: string): Promise<number> {
  const last = await db.quizAttempt.findFirst({
    where: { userSkillId, passed: false },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (!last) return 0;
  return Math.max(0, last.createdAt.getTime() + QUIZ_COOLDOWN_MS - Date.now());
}
