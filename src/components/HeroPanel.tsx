import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { HandHeart } from "lucide-react";
import { ScoreMeter } from "@/components/ScoreMeter";
import { RatingSummary } from "@/components/Stars";
import { VerificationBadge } from "@/components/VerificationBadge";
import { Avatar } from "@/components/ui/Avatar";
import { LinkButton } from "@/components/ui/Button";
import { LEVEL_LABELS } from "@/lib/constants";
import { db } from "@/lib/db";
import { findDemoMatches, meterParts, summaryReasons } from "@/lib/matchQuery";
import { isDemoMode } from "@/lib/session";

/**
 * The landing page's showcase card. Demo mode shows the live ranking of the
 * scripted request; a real deployment shows real top helpers, or an invitation
 * to be one of the first while the community is still empty.
 */
export async function HeroPanel({ loggedIn }: { loggedIn: boolean }) {
  const demo = isDemoMode() ? await findDemoMatches(3) : [];
  if (demo.length > 0) {
    return (
      <Frame>
        <p className="text-sm text-muted">Live ranking for an example request</p>
        <p className="font-display text-lg font-semibold">Beginner guitar lessons, Saturday 10 am</p>
        <p className="text-sm text-muted">Near Peelamedu, budget ₹300/hr</p>
        <ol className="mt-5 flex flex-col gap-4">
          {demo.map((m, i) => (
            <li key={m.candidate.userId} className="menu-in" style={{ "--i": i + 6 } as CSSProperties}>
              <Link href={`/providers/${m.candidate.userId}`} className="group flex items-start gap-3">
                <span className="mt-2 w-4 text-sm font-semibold text-muted">{i + 1}</span>
                <Avatar name={m.candidate.name} userId={m.candidate.userId} version={m.candidate.avatarVersion} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold group-hover:text-loom-600">{m.candidate.name}</p>
                  <p className="truncate text-xs text-muted">{summaryReasons(m, 3).join(", ")}</p>
                  <ScoreMeter parts={meterParts(m)} score={m.score} className="mt-2" />
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </Frame>
    );
  }

  const helpers = await db.user.findMany({
    where: { onboarded: true, skills: { some: {} } },
    orderBy: [{ ratingCount: "desc" }, { trustScore: "desc" }, { createdAt: "desc" }],
    take: 3,
    include: { skills: { include: { skill: true }, orderBy: { level: "desc" }, take: 1 } },
  });

  if (helpers.length === 0) {
    return (
      <Frame>
        <div className="flex flex-col items-start gap-3 py-4">
          <span className="flex size-12 items-center justify-center rounded-full bg-turmeric-50 text-turmeric-700">
            <HandHeart className="size-6" />
          </span>
          <p className="font-display text-2xl font-bold">Be one of the first helpers</p>
          <p className="text-muted">
            J-Ease is just getting started. Add the things you&apos;re good at, from tutoring to fixing fans, and people
            nearby will find you first.
          </p>
          <LinkButton href={loggedIn ? "/profile/edit" : "/signup"} size="lg">
            {loggedIn ? "Add a skill" : "Join J-Ease"}
          </LinkButton>
        </div>
      </Frame>
    );
  }

  return (
    <Frame>
      <p className="text-sm text-muted">Helpers on J-Ease</p>
      <p className="font-display text-lg font-semibold">Trusted by people nearby</p>
      <ul className="mt-5 flex flex-col gap-4">
        {helpers.map((h, i) => {
          const top = h.skills[0];
          return (
            <li key={h.id} className="menu-in" style={{ "--i": i + 6 } as CSSProperties}>
              <Link href={`/providers/${h.id}`} className="group flex items-start gap-3">
                <Avatar name={h.name} userId={h.id} version={h.avatarVersion} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold group-hover:text-loom-600">{h.name}</p>
                  <p className="truncate text-xs text-muted">
                    {top ? `${LEVEL_LABELS[top.level]} ${top.skill.name}` : "Helper"}
                    {h.locality && `, ${h.locality}`}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <RatingSummary avg={h.ratingAvg} count={h.ratingCount} />
                    {top && <VerificationBadge quizPassed={top.quizPassed} endorsements={top.endorsementCount} />}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="relative animate-settle self-center" style={{ animationDelay: "280ms" }}>
      <div className="hero-backing absolute -inset-3 -z-10 rounded-[28px] bg-brand" aria-hidden />
      <div className="rounded-[var(--radius-panel)] border border-line bg-surface p-5 shadow-[0_30px_60px_-30px_rgb(13_31_134/0.45)]">{children}</div>
    </div>
  );
}
