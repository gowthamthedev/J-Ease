import Link from "next/link";
import type { ReactNode } from "react";
import { ReasonChips } from "@/components/ReasonChips";
import { ScoreMeter } from "@/components/ScoreMeter";
import { VerificationBadge } from "@/components/VerificationBadge";
import { Avatar } from "@/components/ui/Avatar";
import { LEVEL_LABELS } from "@/lib/constants";
import type { MatchResult } from "@/lib/matching";
import { meterParts } from "@/lib/matchQuery";

export function ProviderCard({
  result,
  rank,
  actions,
  children,
}: {
  result: MatchResult;
  rank?: number;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const c = result.candidate;
  return (
    <article className="lift rounded-[var(--radius-panel)] border border-line bg-surface p-4 shadow-[0_1px_2px_rgb(16_20_50/0.04)] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex min-w-0 flex-1 gap-3">
          {rank !== undefined && (
            <span className="mt-2.5 w-5 shrink-0 text-center font-display text-sm font-bold text-muted">{rank}</span>
          )}
          <Avatar name={c.name} userId={c.userId} version={c.avatarVersion} />
          <div className="min-w-0 flex-1">
            <Link href={`/providers/${c.userId}`} className="font-semibold hover:text-loom-600">
              {c.name}
            </Link>
            {c.headline && <p className="truncate text-sm text-muted">{c.headline}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">{c.skill.name}</span>
              <span className="text-muted">{LEVEL_LABELS[c.skill.level]}</span>
              <VerificationBadge quizPassed={c.skill.quizPassed} endorsements={c.skill.endorsementCount} />
            </div>
            <ReasonChips reasons={result.reasons.filter((r) => r.key !== "skill" && r.key !== "verification")} className="mt-3" />
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:w-56">
          <div>
            <p className="mb-1 text-xs text-muted">Match score</p>
            <ScoreMeter parts={meterParts(result)} score={result.score} />
          </div>
          {actions && <div className="flex flex-wrap gap-2 sm:justify-end">{actions}</div>}
        </div>
      </div>
      {children}
    </article>
  );
}
