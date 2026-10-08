import Link from "next/link";
import { notFound } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import { CalendarClock, CircleAlert, IndianRupee, MapPin, MonitorSmartphone, Send, Siren } from "lucide-react";
import { inviteProvider } from "@/actions/requests";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProviderCard } from "@/components/ProviderCard";
import { ReasonChips } from "@/components/ReasonChips";
import { ScoreBreakdown } from "@/components/ScoreBreakdown";
import { StatusTimeline } from "@/components/StatusTimeline";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Panel, PanelTitle } from "@/components/ui/Panel";
import { formatRange } from "@/lib/availability";
import { MAX_INVITES, STATUS_LABELS, URGENCY_LABELS, type RequestStatus, type Urgency } from "@/lib/constants";
import { db } from "@/lib/db";
import { matchesForRequest, parseBreakdown } from "@/lib/requests";
import { requireUser } from "@/lib/session";

const STATUS_TONE: Record<RequestStatus, BadgeTone> = {
  OPEN: "loom",
  ACCEPTED: "leaf",
  AWAITING_CONFIRMATION: "turmeric",
  COMPLETED: "leaf",
  CANCELLED: "chili",
};

const MATCH_STATUS_LABEL: Record<string, { label: string; tone: BadgeTone }> = {
  INVITED: { label: "Invite sent", tone: "loom" },
  OFFERED: { label: "Offered to help", tone: "turmeric" },
  ACCEPTED: { label: "Accepted", tone: "leaf" },
  DECLINED: { label: "Declined", tone: "chili" },
  CLOSED: { label: "Closed", tone: "neutral" },
};

export default async function RequestPage(props: PageProps<"/requests/[id]">) {
  const { id } = await props.params;
  const params = await props.searchParams;
  const user = await requireUser(`/requests/${id}`);

  const request = await db.serviceRequest.findUnique({
    where: { id },
    include: {
      skill: true,
      seeker: { select: { id: true, name: true, headline: true, locality: true } },
      matches: { include: { provider: { select: { id: true, name: true, headline: true } } }, orderBy: { createdAt: "asc" } },
      reviews: { select: { reviewerId: true } },
    },
  });
  if (!request) notFound();

  const isSeeker = request.seekerId === user.id;
  const myMatch = request.matches.find((m) => m.providerId === user.id);
  if (!isSeeker && !myMatch && request.status !== "OPEN") notFound();

  const status = request.status as RequestStatus;
  const seekerReviewed = request.reviews.some((r) => r.reviewerId === request.seekerId);
  const hasMatch = request.matches.some((m) => m.status !== "DECLINED");
  const reached =
    status === "COMPLETED" ? (seekerReviewed ? 4 : 3) : status === "ACCEPTED" || status === "AWAITING_CONFIRMATION" ? 2 : hasMatch ? 1 : 0;

  const pendingInvites = request.matches.filter((m) => m.status === "INVITED").length;
  const contacted = new Map(request.matches.map((m) => [m.providerId, m.status]));
  const ranked = isSeeker && status === "OPEN" ? (await matchesForRequest(request)).slice(0, 8) : [];

  const flashError = typeof params.error === "string" ? params.error : null;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      {params.invited && (
        <p className="rounded-[var(--radius-field)] bg-leaf-50 px-4 py-3 text-sm text-leaf-700">
          Request posted and sent. You&apos;ll be notified when they reply. Meanwhile, here are other good matches.
        </p>
      )}
      {flashError && (
        <p role="alert" className="flex items-center gap-2 rounded-[var(--radius-field)] bg-chili-50 px-4 py-3 text-sm text-chili-500">
          <CircleAlert className="size-4 shrink-0" /> {flashError}
        </p>
      )}

      <section className="rounded-[var(--radius-panel)] border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-loom-50 text-loom-600">
              <CategoryIcon category={request.skill.category} className="size-5" />
            </span>
            <div>
              <p className="text-sm text-muted">{request.skill.name}</p>
              <h1 className="text-2xl font-bold">{request.title}</h1>
            </div>
          </div>
          <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="size-4" />
            {request.preferredDate && request.startMin != null
              ? `${format(request.preferredDate, "EEE d MMM")}, ${formatRange(request.startMin, request.startMin + request.durationMin)}`
              : `Flexible timing, ${request.durationMin} min`}
          </span>
          <span className="inline-flex items-center gap-1.5">
            {request.mode === "ONLINE" ? <MonitorSmartphone className="size-4" /> : <MapPin className="size-4" />}
            {request.mode === "ONLINE" ? "Online" : request.locality}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <IndianRupee className="size-4" />
            {request.budget != null ? `Up to ₹${request.budget}/hr` : "Flexible budget"}
          </span>
          {request.urgency === "HIGH" && (
            <span className="inline-flex items-center gap-1.5 text-chili-500">
              <Siren className="size-4" /> {URGENCY_LABELS[request.urgency as Urgency]}
            </span>
          )}
          <span>Posted {formatDistanceToNow(request.createdAt, { addSuffix: true })}</span>
        </div>
        {request.description && <p className="mt-4 whitespace-pre-line">{request.description}</p>}

        {!isSeeker && (
          <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
            <Avatar name={request.seeker.name} size="sm" />
            <p className="text-sm">
              Requested by{" "}
              <Link href={`/providers/${request.seeker.id}`} className="font-semibold hover:text-loom-600">
                {request.seeker.name}
              </Link>
              {request.seeker.headline && <span className="text-muted">, {request.seeker.headline}</span>}
            </p>
          </div>
        )}

        <div className="mt-6 border-t border-line pt-5">
          {status === "CANCELLED" ? (
            <p className="text-center text-sm text-chili-500">This request was cancelled.</p>
          ) : (
            <StatusTimeline reached={reached} active={reached + 1} />
          )}
        </div>
      </section>

      {!isSeeker && myMatch && (() => {
        const b = parseBreakdown(myMatch.breakdown);
        return (
          <Panel>
            <PanelTitle>
              {myMatch.status === "INVITED" ? `${request.seeker.name.split(" ")[0]} invited you` : "Your match"}
            </PanelTitle>
            <p className="mt-1 text-sm text-muted">
              You ranked with a match score of <span className="font-semibold text-ink">{Math.round(myMatch.score)}</span>{" "}
              for this request.
            </p>
            {b && (
              <>
                <ReasonChips reasons={b.reasons.filter((r) => r.key !== "skill")} className="mt-3" />
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm font-semibold text-loom-600">Why you matched</summary>
                  <div className="mt-3">
                    <ScoreBreakdown components={b.components} weights={b.weights} boost={b.boost} score={Math.round(myMatch.score)} />
                  </div>
                </details>
              </>
            )}
          </Panel>
        );
      })()}

      {isSeeker && request.matches.length > 0 && (
        <Panel>
          <PanelTitle>People you&apos;ve contacted</PanelTitle>
          <ul className="mt-3 divide-y divide-line">
            {request.matches.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-3">
                <Avatar name={m.provider.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link href={`/providers/${m.provider.id}`} className="font-medium hover:text-loom-600">
                    {m.provider.name}
                  </Link>
                  <p className="text-xs text-muted">
                    Match score {Math.round(m.score)} · {formatDistanceToNow(m.createdAt, { addSuffix: true })}
                  </p>
                </div>
                <Badge tone={MATCH_STATUS_LABEL[m.status]?.tone ?? "neutral"}>{MATCH_STATUS_LABEL[m.status]?.label ?? m.status}</Badge>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {isSeeker && status === "OPEN" && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">Top matches</h2>
              <p className="text-sm text-muted">
                Ranked by skill, distance, free time, trust, verification and price. You can send up to {MAX_INVITES}{" "}
                invites at a time ({pendingInvites} waiting).
              </p>
            </div>
          </div>
          {ranked.length === 0 ? (
            <Panel className="text-center text-sm text-muted">
              Nobody nearby offers this yet. Try switching to an online session, or check back later.
            </Panel>
          ) : (
            <ol className="flex flex-col gap-3">
              {ranked.map((m, i) => {
                const already = contacted.get(m.candidate.userId);
                return (
                  <li key={m.candidate.userId}>
                    <ProviderCard
                      result={m}
                      rank={i + 1}
                      actions={
                        already ? (
                          <Badge tone={MATCH_STATUS_LABEL[already]?.tone ?? "neutral"}>
                            {MATCH_STATUS_LABEL[already]?.label ?? already}
                          </Badge>
                        ) : (
                          <form action={inviteProvider}>
                            <input type="hidden" name="requestId" value={request.id} />
                            <input type="hidden" name="providerId" value={m.candidate.userId} />
                            <Button type="submit" size="sm" disabled={pendingInvites >= MAX_INVITES}>
                              <Send className="size-3.5" /> Send request
                            </Button>
                          </form>
                        )
                      }
                    >
                      <details className="mt-4 border-t border-line pt-3">
                        <summary className="cursor-pointer text-sm font-semibold text-loom-600">
                          Why {m.candidate.name.split(" ")[0]} ranked #{i + 1}
                        </summary>
                        <div className="mt-3">
                          <ScoreBreakdown components={m.components} weights={m.weights} boost={m.boost} score={m.score} />
                        </div>
                      </details>
                    </ProviderCard>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}

      {!isSeeker && !myMatch && (
        <Panel className="text-sm text-muted">
          This request is open. If you offer {request.skill.name}, you&apos;ll be able to offer help from your dashboard.
          <div className="mt-3">
            <LinkButton href="/dashboard" variant="secondary" size="sm">
              Go to dashboard
            </LinkButton>
          </div>
        </Panel>
      )}
    </main>
  );
}
