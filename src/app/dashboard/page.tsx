import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { BellRing, ChevronRight, Plus, Search } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { RecommendedSection } from "@/components/RecommendedSection";
import { RatingSummary } from "@/components/Stars";
import { TrustScoreRing } from "@/components/TrustScoreRing";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Tabs } from "@/components/ui/Tabs";
import { STATUS_LABELS, type RequestStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { quizSkillIds } from "@/lib/quiz";
import { jobsAwaitingMyReview } from "@/lib/requests";
import { requireUser } from "@/lib/session";
import { PushToggle } from "@/components/PushToggle";

const STATUS_TONE: Record<RequestStatus, BadgeTone> = {
  OPEN: "loom",
  ACCEPTED: "leaf",
  AWAITING_CONFIRMATION: "turmeric",
  COMPLETED: "neutral",
  CANCELLED: "chili",
};
const ACTIVE: RequestStatus[] = ["OPEN", "ACCEPTED", "AWAITING_CONFIRMATION"];

type Row = {
  id: string;
  title: string;
  status: RequestStatus;
  category: string;
  skill: string;
  when: Date;
  detail: string;
};

export default async function DashboardPage(props: PageProps<"/dashboard">) {
  const user = await requireUser("/dashboard");
  const { tab, done } = await props.searchParams;

  const [me, myRequests, invites, jobs, unreviewed] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { trustScore: true, ratingAvg: true, ratingCount: true, completedCount: true, _count: { select: { skills: true } } },
    }),
    db.serviceRequest.findMany({
      where: { seekerId: user.id },
      include: { skill: true, provider: { select: { name: true } }, matches: { select: { status: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    db.match.findMany({
      where: { providerId: user.id, status: "INVITED", request: { status: "OPEN" } },
      include: { request: { include: { skill: true, seeker: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
    }),
    db.serviceRequest.findMany({
      where: { providerId: user.id, status: { in: ["ACCEPTED", "AWAITING_CONFIRMATION", "COMPLETED"] } },
      include: { skill: true, seeker: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    jobsAwaitingMyReview(user.id),
  ]);
  const quizIds = await quizSkillIds();
  const unverified = (
    await db.userSkill.findMany({ where: { userId: user.id, quizPassed: false }, include: { skill: true } })
  ).filter((s) => quizIds.has(s.skillId));

  const toConfirm = myRequests.filter((r) => r.status === "AWAITING_CONFIRMATION");
  const todo = [
    ...invites.map((m) => ({ href: `/requests/${m.requestId}`, text: `${m.request.seeker.name} invited you: “${m.request.title}”`, cta: "Respond" })),
    ...toConfirm.map((r) => ({ href: `/requests/${r.id}`, text: `${r.provider?.name ?? "Your provider"} finished “${r.title}”`, cta: "Confirm" })),
    ...unreviewed.map((r) => ({ href: `/requests/${r.id}`, text: `Leave a review for “${r.title}”`, cta: "Review" })),
    ...unverified.map((s) => ({
      href: `/verify/${s.id}`,
      text: `Get verified in ${s.skill.name} to rank higher in matches`,
      cta: "Take quiz",
    })),
  ];

  const activeTab = tab === "jobs" || tab === "requests" || tab === "for-you" ? tab : invites.length > 0 || (me._count.skills > 0 && myRequests.length === 0) ? "jobs" : "requests";

  const requestRows: Row[] = [...myRequests]
    .sort((a, b) => Number(ACTIVE.includes(b.status as RequestStatus)) - Number(ACTIVE.includes(a.status as RequestStatus)))
    .map((r) => {
      const invited = r.matches.filter((m) => m.status === "INVITED").length;
      const offered = r.matches.filter((m) => m.status === "OFFERED").length;
      return {
        id: r.id,
        title: r.title,
        status: r.status as RequestStatus,
        category: r.skill.category,
        skill: r.skill.name,
        when: r.createdAt,
        detail: r.provider
          ? `With ${r.provider.name}`
          : r.status === "OPEN"
            ? [invited && `${invited} invite${invited > 1 ? "s" : ""} waiting`, offered && `${offered} offer${offered > 1 ? "s" : ""}`]
                .filter(Boolean)
                .join(", ") || "No one contacted yet"
            : "",
      };
    });

  const jobRows: Row[] = [
    ...invites.map((m) => ({
      id: m.requestId,
      title: m.request.title,
      status: "OPEN" as RequestStatus,
      category: m.request.skill.category,
      skill: m.request.skill.name,
      when: m.createdAt,
      detail: `Invite from ${m.request.seeker.name}, match score ${Math.round(m.score)}`,
    })),
    ...jobs.map((r) => ({
      id: r.id,
      title: r.title,
      status: r.status as RequestStatus,
      category: r.skill.category,
      skill: r.skill.name,
      when: r.completedAt ?? r.acceptedAt ?? r.createdAt,
      detail: `For ${r.seeker.name}`,
    })),
  ];

  const rows = activeTab === "jobs" ? jobRows : requestRows;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      {done === "password" && (
        <p role="status" className="animate-slide-down rounded-[var(--radius-field)] bg-leaf-50 px-4 py-3 text-sm text-leaf-700">
          Your password has been changed and you&apos;re logged in. Other devices have been signed out.
        </p>
      )}
      <PushToggle promptOnly />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Hi, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-muted">Your requests, jobs and anything waiting on you.</p>
        </div>
        <div className="flex gap-2">
          <LinkButton href="/search" variant="secondary">
            <Search className="size-4" /> Find help
          </LinkButton>
          <LinkButton href="/requests/new">
            <Plus className="size-4" /> Post a request
          </LinkButton>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Panel className="flex items-center gap-4">
          <TrustScoreRing score={me.trustScore} size={64} />
          <div>
            <p className="text-sm text-muted">Trust score</p>
            <Link href={`/providers/${user.id}`} className="text-sm font-semibold text-loom-600 hover:underline">
              View profile
            </Link>
          </div>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Rating as a provider</p>
          <div className="mt-1">
            <RatingSummary avg={me.ratingAvg} count={me.ratingCount} />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Jobs completed</p>
          <p className="font-display text-3xl font-bold">{me.completedCount}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Open requests</p>
          <p className="font-display text-3xl font-bold">{myRequests.filter((r) => r.status === "OPEN").length}</p>
        </Panel>
      </section>

      {todo.length > 0 && (
        <Panel className="border-loom-200 bg-loom-50/50">
          <h2 className="flex items-center gap-2 font-semibold">
            <BellRing className="size-4 text-loom-600" /> Needs your attention
          </h2>
          <ul className="mt-2 divide-y divide-loom-100">
            {todo.map((t) => (
              <li key={t.href + t.cta}>
                <Link href={t.href} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-loom-700">
                  <span>{t.text}</span>
                  <span className="flex shrink-0 items-center font-semibold text-loom-600">
                    {t.cta} <ChevronRight className="size-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <section>
        <Tabs
          active={activeTab}
          tabs={[
            { key: "requests", label: "My requests", href: "/dashboard?tab=requests", count: toConfirm.length },
            { key: "jobs", label: "Jobs for me", href: "/dashboard?tab=jobs", count: invites.length },
            { key: "for-you", label: "Recommended", href: "/dashboard?tab=for-you" },
          ]}
        />
        {activeTab === "for-you" ? (
          <RecommendedSection user={user} hasSkills={me._count.skills > 0} />
        ) : rows.length === 0 ? (
          <div className="mt-4 rounded-[var(--radius-panel)] border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
            {activeTab === "jobs" ? (
              me._count.skills > 0 ? (
                "No jobs yet. When someone invites you, it'll show up here."
              ) : (
                <>
                  Add a skill to your profile to start getting invites.{" "}
                  <Link href="/profile/edit" className="font-semibold text-loom-600 hover:underline">
                    Add a skill
                  </Link>
                </>
              )
            ) : (
              <>
                You haven&apos;t posted a request yet.{" "}
                <Link href="/requests/new" className="font-semibold text-loom-600 hover:underline">
                  Post your first request
                </Link>
              </>
            )}
          </div>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {rows.map((r) => (
              <li key={`${r.id}-${r.detail}`}>
                <Link
                  href={`/requests/${r.id}`}
                  className="flex items-center gap-4 rounded-[var(--radius-field)] border border-line bg-surface p-4 hover:border-loom-200"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-loom-50 text-loom-600">
                    <CategoryIcon category={r.category} className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{r.title}</p>
                    <p className="truncate text-sm text-muted">
                      {r.skill}
                      {r.detail && ` · ${r.detail}`}
                    </p>
                  </div>
                  <div className="hidden shrink-0 text-right text-xs text-muted sm:block" title={format(r.when, "d MMM yyyy, h:mm a")}>
                    {formatDistanceToNow(r.when, { addSuffix: true })}
                  </div>
                  <Badge tone={STATUS_TONE[r.status]}>{r.status === "OPEN" && activeTab === "jobs" ? "Invited" : STATUS_LABELS[r.status]}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
