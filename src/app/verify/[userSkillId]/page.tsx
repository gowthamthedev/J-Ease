import { notFound } from "next/navigation";
import { BadgeCheck, Clock } from "lucide-react";
import { QuizForm } from "@/components/QuizForm";
import { VerificationBadge } from "@/components/VerificationBadge";
import { LinkButton } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { QUIZ_LENGTH, QUIZ_PASS_MARK } from "@/lib/constants";
import { db } from "@/lib/db";
import { cooldownLeft, drawQuiz, quizSkillIds } from "@/lib/quiz";
import { requireUser } from "@/lib/session";

export default async function VerifyPage(props: PageProps<"/verify/[userSkillId]">) {
  const { userSkillId } = await props.params;
  const user = await requireUser(`/verify/${userSkillId}`);
  const userSkill = await db.userSkill.findUnique({ where: { id: userSkillId }, include: { skill: true } });
  if (!userSkill || userSkill.userId !== user.id) notFound();

  const profileHref = `/providers/${user.id}`;
  const hasQuiz = (await quizSkillIds()).has(userSkill.skillId);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">Skill verification</p>
      <h1 className="text-3xl font-bold">{userSkill.skill.name} quiz</h1>
      <div className="mb-6 mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>Current badge:</span>
        <VerificationBadge quizPassed={userSkill.quizPassed} endorsements={userSkill.endorsementCount} />
      </div>

      {userSkill.quizPassed ? (
        <Panel className="flex flex-col items-start gap-3">
          <p className="flex items-center gap-2 font-semibold text-leaf-700">
            <BadgeCheck className="size-5" /> You&apos;ve already passed this quiz.
          </p>
          <p className="text-sm text-muted">
            Two endorsements from people you&apos;ve helped will upgrade it to “Fully verified”.
          </p>
          <LinkButton href={profileHref} variant="secondary">
            Back to your profile
          </LinkButton>
        </Panel>
      ) : !hasQuiz ? (
        <Panel className="flex flex-col items-start gap-3">
          <p className="font-semibold">There&apos;s no quiz for {userSkill.skill.name} yet.</p>
          <p className="text-sm text-muted">
            You can still get verified through endorsements: after a completed job, the person you helped can endorse
            this skill. Two endorsements verify it.
          </p>
          <LinkButton href={profileHref} variant="secondary">
            Back to your profile
          </LinkButton>
        </Panel>
      ) : (
        <QuizBody userSkillId={userSkill.id} skillId={userSkill.skillId} skillName={userSkill.skill.name} endorsements={userSkill.endorsementCount} profileHref={profileHref} />
      )}
    </main>
  );
}

async function QuizBody(props: { userSkillId: string; skillId: string; skillName: string; endorsements: number; profileHref: string }) {
  const wait = await cooldownLeft(props.userSkillId);
  if (wait > 0) {
    return (
      <Panel className="flex items-center gap-3 text-sm">
        <Clock className="size-5 text-turmeric-700" />
        You can try again in about {Math.ceil(wait / 1000)} seconds. Reload this page then.
      </Panel>
    );
  }
  const questions = await drawQuiz(props.skillId);
  return (
    <>
      <p className="mb-5 text-muted">
        {QUIZ_LENGTH} quick questions. Get {QUIZ_PASS_MARK} right to earn the Quiz-verified badge, which lifts your match
        score and trust score.
      </p>
      <QuizForm
        userSkillId={props.userSkillId}
        skillName={props.skillName}
        questions={questions}
        passMark={QUIZ_PASS_MARK}
        endorsements={props.endorsements}
        profileHref={props.profileHref}
      />
    </>
  );
}
