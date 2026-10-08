"use server";

import { revalidatePath } from "next/cache";
import { QUIZ_LENGTH, QUIZ_PASS_MARK } from "@/lib/constants";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";
import { cooldownLeft, gradeQuiz, type GradedQuestion } from "@/lib/quiz";
import { requireActionUser } from "@/lib/session";
import { recomputeUserStats } from "@/lib/stats";

export type QuizResult =
  | {
      error?: undefined;
      score: number;
      passed: boolean;
      graded: GradedQuestion[];
      trustBefore: number;
      trustAfter: number;
      cooldownMs: number;
    }
  | { error: string }
  | undefined;

export async function submitQuiz(_prev: QuizResult, formData: FormData): Promise<QuizResult> {
  const user = await requireActionUser();
  const userSkillId = String(formData.get("userSkillId") ?? "");
  const userSkill = await db.userSkill.findUnique({ where: { id: userSkillId }, include: { skill: true } });
  if (!userSkill || userSkill.userId !== user.id) return { error: "You can only take quizzes for your own skills." };
  if (userSkill.quizPassed) return { error: "You've already passed this quiz." };

  const wait = await cooldownLeft(userSkillId);
  if (wait > 0) return { error: `Take a short break. You can try again in ${Math.ceil(wait / 1000)} seconds.` };

  const ids = formData.getAll("questionId").map(String);
  const answers = new Map<string, number | null>(
    ids.map((id) => {
      const raw = formData.get(`answer_${id}`);
      const n = raw === null ? NaN : Number(raw);
      return [id, Number.isInteger(n) ? n : null];
    }),
  );
  const graded = await gradeQuiz(userSkill.skillId, answers);
  if (!graded) return { error: "This quiz has expired. Reload the page to get a fresh set of questions." };

  const score = graded.filter((g) => g.correct).length;
  const passed = score >= QUIZ_PASS_MARK;
  const trustBefore = (await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { trustScore: true } })).trustScore;

  await db.quizAttempt.create({ data: { userSkillId, score, passed } });
  let trustAfter = trustBefore;
  if (passed) {
    await db.userSkill.update({ where: { id: userSkillId }, data: { quizPassed: true, verifiedAt: new Date() } });
    trustAfter = (await recomputeUserStats(db, user.id)).score;
    await notify(user.id, `You're now quiz-verified in ${userSkill.skill.name} (${score}/${QUIZ_LENGTH})`, `/providers/${user.id}`);
    revalidatePath(`/providers/${user.id}`);
  }

  return { score, passed, graded, trustBefore, trustAfter, cooldownMs: passed ? 0 : await cooldownLeft(userSkillId) };
}
