"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { CheckCircle2, PartyPopper, RotateCcw, XCircle } from "lucide-react";
import { submitQuiz } from "@/actions/verification";
import { VerificationBadge } from "@/components/VerificationBadge";
import { Button, LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Question = { id: string; question: string; options: string[] };

export function QuizForm({
  userSkillId,
  skillName,
  questions,
  passMark,
  endorsements,
  profileHref,
}: {
  userSkillId: string;
  skillName: string;
  questions: Question[];
  passMark: number;
  endorsements: number;
  profileHref: string;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(submitQuiz, undefined);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const answered = Object.keys(answers).length;

  // Count down until another attempt is allowed after a failed quiz.
  const result = state && "score" in state ? state : null;
  const cooldownMs = result?.cooldownMs ?? 0;
  useEffect(() => {
    if (!cooldownMs) return;
    const until = Date.now() + cooldownMs;
    const tick = () => setSecondsLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [cooldownMs]);

  if (result) {
    const state = result;
    const delta = state.trustAfter - state.trustBefore;
    return (
      <div className="flex flex-col gap-5">
        <div
          className={cn(
            "flex flex-col items-center gap-2 rounded-[var(--radius-panel)] border p-6 text-center",
            state.passed ? "border-leaf-100 bg-leaf-50" : "border-turmeric-100 bg-turmeric-50",
          )}
        >
          {state.passed ? <PartyPopper className="size-8 text-leaf-500" /> : <RotateCcw className="size-8 text-turmeric-700" />}
          <p className="font-display text-4xl font-bold">
            {state.score}/{questions.length}
          </p>
          <p className="font-semibold">
            {state.passed ? `You're verified in ${skillName}!` : `Not quite. You need ${passMark} out of ${questions.length} to pass.`}
          </p>
          {state.passed ? (
            <div className="mt-1 flex flex-col items-center gap-2 text-sm">
              <div className="flex items-center gap-2">
                <VerificationBadge quizPassed={false} endorsements={endorsements} />
                <span aria-hidden>→</span>
                <VerificationBadge quizPassed endorsements={endorsements} />
              </div>
              <p className="text-leaf-700">
                Trust score {state.trustBefore.toFixed(1)} → {state.trustAfter.toFixed(1)} ({delta >= 0 ? "+" : ""}
                {delta.toFixed(1)}). You&apos;ll also rank higher in matches for {skillName}.
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted">Review the answers below, then try a fresh set of questions.</p>
          )}
        </div>

        <ol className="flex flex-col gap-3">
          {state.graded.map((g, i) => (
            <li key={g.id} className="rounded-[var(--radius-field)] border border-line bg-surface p-4 text-sm">
              <p className="flex items-start gap-2 font-medium">
                {g.correct ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-leaf-500" />
                ) : (
                  <XCircle className="mt-0.5 size-4 shrink-0 text-chili-500" />
                )}
                {i + 1}. {g.question}
              </p>
              <p className="mt-1 pl-6 text-muted">
                {g.correct ? (
                  <>Your answer: {g.options[g.answer]}</>
                ) : (
                  <>
                    {g.chosen !== null ? <>You chose “{g.options[g.chosen]}”. </> : "No answer. "}
                    Correct: <span className="font-medium text-ink">{g.options[g.answer]}</span>
                  </>
                )}
              </p>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap gap-2">
          <LinkButton href={profileHref} variant={state.passed ? "primary" : "secondary"}>
            View your profile
          </LinkButton>
          {!state.passed && (
            <Button onClick={() => router.refresh()} disabled={secondsLeft > 0}>
              <RotateCcw className="size-4" /> {secondsLeft > 0 ? `Try again in ${secondsLeft}s` : "Try a new set"}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="userSkillId" value={userSkillId} />
      <div className="sticky top-16 z-10 -mx-1 flex items-center gap-3 bg-paper/95 px-1 py-2 backdrop-blur">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface ring-1 ring-line">
          <div className="weave h-full bg-brand transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} />
        </div>
        <span className="text-sm tabular-nums text-muted">
          {answered}/{questions.length} answered
        </span>
      </div>

      {questions.map((q, i) => (
        <fieldset key={q.id} className="rounded-[var(--radius-panel)] border border-line bg-surface p-5">
          <input type="hidden" name="questionId" value={q.id} />
          <legend className="sr-only">Question {i + 1}</legend>
          <p className="font-medium">
            <span className="mr-2 text-muted">{i + 1}.</span>
            {q.question}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {q.options.map((opt, idx) => (
              <label
                key={idx}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-[var(--radius-field)] border px-3 py-2.5 text-sm",
                  answers[q.id] === idx ? "border-loom-600 bg-loom-50 text-loom-700" : "border-line hover:border-loom-200",
                )}
              >
                <input
                  type="radio"
                  name={`answer_${q.id}`}
                  value={idx}
                  checked={answers[q.id] === idx}
                  onChange={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                  className="accent-loom-600"
                />
                {opt}
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      {state?.error && (
        <p role="alert" className="rounded-[var(--radius-field)] bg-chili-50 px-3 py-2 text-sm text-chili-500">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending || answered < questions.length} className="self-start">
        {pending ? "Checking…" : answered < questions.length ? `Answer all ${questions.length} questions` : "Submit answers"}
      </Button>
    </form>
  );
}
