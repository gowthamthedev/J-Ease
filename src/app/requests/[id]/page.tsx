import type { CSSProperties } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import {
  CalendarClock,
  Check,
  CircleAlert,
  CircleCheck,
  HandHelping,
  Hourglass,
  IndianRupee,
  MapPin,
  MonitorSmartphone,
  Send,
  Siren,
  ThumbsUp,
  X,
} from "lucide-react";
import { inviteProvider, offerHelp } from "@/actions/requests";
import { endorseSkill } from "@/actions/reviews";
import { ActionButton } from "@/components/ActionButton";
import { ChatPanel } from "@/components/ChatPanel";
import { AreaMap } from "@/components/map/AreaMap";
import { providerMarkers } from "@/lib/mapMarkers";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProviderCard } from "@/components/ProviderCard";
import { RatingForm } from "@/components/RatingForm";
import { ReasonChips } from "@/components/ReasonChips";
import { ScoreBreakdown } from "@/components/ScoreBreakdown";
import { Stars } from "@/components/Stars";
import { StatusTimeline } from "@/components/StatusTimeline";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Panel, PanelTitle } from "@/components/ui/Panel";
import { formatRange } from "@/lib/availability";
import { MAX_INVITES, STATUS_LABELS, URGENCY_LABELS, type MatchStatus, type RequestStatus, type Urgency } from "@/lib/constants";
import { CHAT_STATUSES, listMessages } from "@/lib/chat";
import { db } from "@/lib/db";
import { matchesForRequest, parseBreakdown } from "@/lib/requests";
import { timelineStep } from "@/lib/requestMachine";
import { requireUser } from "@/lib/session";

const STATUS_TONE: Record<RequestStatus, BadgeTone> = {
  OPEN: "loom",
  ACCEPTED: "leaf",
  AWAITING_CONFIRMATION: "turmeric",
  COMPLETED: "leaf",
  CANCELLED: "chili",
};

const MATCH_STATUS: Record<MatchStatus, { label: string; tone: BadgeTone }> = {
  INVITED: { label: "Invite sent", tone: "loom" },
  OFFERED: { label: "Offered to help", tone: "turmeric" },
  ACCEPTED: { label: "Accepted", tone: "leaf" },
  DECLINED: { label: "Declined", tone: "chili" },
  CLOSED: { label: "Closed", tone: "neutral" },
};

const FLASH: Record<string, string> = {
  accepted: "Accepted. You're now connected. Use the details below to coordinate.",
  declined: "Declined. They'll be told so they can ask someone else.",
  "offer-declined": "Offer declined.",
  "marked-done": "Marked as done. We've asked them to confirm.",
  completed: "Confirmed as completed. Leave a review below.",
  cancelled: "Request cancelled. Anyone you'd contacted has been told.",
  endorsed: "Thanks! Your endorsement now counts toward their verification.",
  offered: "Offer sent. You'll be notified if they accept.",
};

export default async function RequestPage(props: PageProps<"/requests/[id]">) {
  const { id } = await props.params;
  const params = await props.searchParams;
  const user = await requireUser(`/requests/${id}`);

  const request = await db.serviceRequest.findUnique({
    where: { id },
    include: {
      skill: true,
      seeker: { select: { id: true, name: true, headline: true, locality: true, avatarVersion: true } },
      provider: { select: { id: true, name: true, headline: true, locality: true, trustScore: true, avatarVersion: true } },
      matches: { include: { provider: { select: { id: true, name: true, headline: true, avatarVersion: true } } }, orderBy: { createdAt: "asc" } },
      reviews: { include: { reviewer: { select: { id: true, name: true, avatarVersion: true } } }, orderBy: { createdAt: "asc" } },
      endorsements: { select: { endorserId: true } },
    },
  });
  if (!request) notFound();

  const isSeeker = request.seekerId === user.id;
  const isProvider = request.providerId === user.id;
  const myMatch = request.matches.find((m) => m.providerId === user.id);
  if (!isSeeker && !isProvider && !myMatch && request.status !== "OPEN") notFound();

  const status = request.status as RequestStatus;
  const matchesSnap = request.matches.map((m) => ({ providerId: m.providerId, status: m.status as MatchStatus }));
  const reached = timelineStep({ status, seekerId: request.seekerId, matches: matchesSnap, reviews: request.reviews });
  const pendingInvites = request.matches.filter((m) => m.status === "INVITED").length;
  const offers = request.matches.filter((m) => m.status === "OFFERED");
  const contacted = new Map(request.matches.map((m) => [m.providerId, m.status as MatchStatus]));
  const ranked = isSeeker && status === "OPEN" ? (await matchesForRequest(request)).slice(0, 8) : [];

  const iReviewed = request.reviews.some((r) => r.reviewerId === user.id);
  const iEndorsed = request.endorsements.some((e) => e.endorserId === user.id);
  const other = isSeeker ? request.provider : request.seeker;
  const seekerFirst = request.seeker.name.split(" ")[0];
  const providerFirst = request.provider?.name.split(" ")[0] ?? "";

  const chatOpen = (isSeeker || isProvider) && !!request.provider && CHAT_STATUSES.includes(status);
  const offersThisSkill =
    !isSeeker && !myMatch && status === "OPEN"
      ? !!(await db.userSkill.findUnique({ where: { userId_skillId: { userId: user.id, skillId: request.skillId } } }))
      : false;
  const messages = chatOpen ? await listMessages(request.id) : [];

  // Opening the request counts as reading its notifications.
  await db.notification.updateMany({
    where: { userId: user.id, read: false, link: { startsWith: `/requests/${request.id}` } },
    data: { read: true },
  });

  const flashDone = typeof params.done === "string" ? FLASH[params.done] : null;
  const flashError = typeof params.error === "string" ? params.error : null;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      {params.invited && (
        <Notice tone="good">Request posted and sent. You&apos;ll be notified when they reply. Meanwhile, here are other good matches.</Notice>
      )}
      {flashDone && <Notice tone="good">{flashDone}</Notice>}
      {flashError && <Notice tone="error">{flashError}</Notice>}

      <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-5 sm:p-6">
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
          <PersonLine label="Requested by" person={request.seeker} />
        )}

        <div className="mt-6 border-t border-line pt-5">
          {status === "CANCELLED" ? (
            <p className="text-center text-sm text-chili-500">This request was cancelled.</p>
          ) : (
            <StatusTimeline reached={reached} active={reached < 4 ? reached + 1 : undefined} />
          )}
        </div>
      </section>

      {/* Provider: answer an invite */}
      {myMatch && !isProvider && (() => {
        const b = parseBreakdown(myMatch.breakdown);
        const invited = myMatch.status === "INVITED" && status === "OPEN";
        return (
          <Panel className={invited ? "border-loom-200 ring-2 ring-loom-100" : undefined}>
            <PanelTitle>
              {invited
                ? `${seekerFirst} invited you`
                : myMatch.status === "OFFERED"
                  ? `You offered to help ${seekerFirst}`
                  : myMatch.status === "DECLINED"
                    ? "You declined this request"
                    : "This request went to someone else"}
            </PanelTitle>
            <p className="mt-1 text-sm text-muted">
              Your match score for this request is <span className="font-semibold text-ink">{Math.round(myMatch.score)}</span>.
            </p>
            {b && <ReasonChips reasons={b.reasons.filter((r) => r.key !== "skill")} className="mt-3" />}
            {invited && (
              <div className="mt-4 flex flex-wrap gap-2">
                <ActionButton requestId={request.id} action="ACCEPT_INVITE">
                  <Check className="size-4" /> Accept request
                </ActionButton>
                <ActionButton requestId={request.id} action="DECLINE_INVITE" variant="danger">
                  <X className="size-4" /> Decline
                </ActionButton>
              </div>
            )}
            {b && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-semibold text-loom-600">Why you matched</summary>
                <div className="mt-3">
                  <ScoreBreakdown components={b.components} weights={b.weights} boost={b.boost} score={Math.round(myMatch.score)} />
                </div>
              </details>
            )}
          </Panel>
        );
      })()}

      {/* Both sides: accepted / waiting / done */}
      {(isSeeker || isProvider) && request.provider && status !== "OPEN" && status !== "CANCELLED" && (
        <Panel>
          {status === "ACCEPTED" && (
            <StepHeader icon={<CircleCheck className="size-5 text-leaf-500" />}>
              {isSeeker ? `${providerFirst} is helping you` : `You're helping ${seekerFirst}`}
            </StepHeader>
          )}
          {status === "AWAITING_CONFIRMATION" && (
            <StepHeader icon={<Hourglass className="size-5 text-turmeric-500" />}>
              {isSeeker ? `${providerFirst} marked this as done` : `Waiting for ${seekerFirst} to confirm`}
            </StepHeader>
          )}
          {status === "COMPLETED" && (
            <StepHeader icon={<CircleCheck className="size-5 text-leaf-500" />}>Job completed</StepHeader>
          )}
          {/* Providers already see the requester in the header above. */}
          {isSeeker && other && <PersonLine label="Provider" person={other} />}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {status === "ACCEPTED" && isProvider && (
              <>
                <ActionButton requestId={request.id} action="MARK_DONE">
                  <Check className="size-4" /> Mark work done
                </ActionButton>
                <span className="text-sm text-muted">Do this once the session or job is finished.</span>
              </>
            )}
            {status === "ACCEPTED" && isSeeker && (
              <span className="text-sm text-muted">{providerFirst} will mark the job done when it&apos;s finished.</span>
            )}
            {status === "AWAITING_CONFIRMATION" && isSeeker && (
              <>
                <ActionButton requestId={request.id} action="CONFIRM">
                  <Check className="size-4" /> Confirm it&apos;s done
                </ActionButton>
                <span className="text-sm text-muted">Confirming lets you both leave reviews.</span>
              </>
            )}
          </div>
        </Panel>
      )}

      {chatOpen && other && (
        <ChatPanel
          requestId={request.id}
          meId={user.id}
          otherName={other.name}
          initial={messages}
        />
      )}

      {/* Reviews and endorsement */}
      {status === "COMPLETED" && (isSeeker || isProvider) && (
        <Panel>
          <PanelTitle>Reviews</PanelTitle>
          {request.reviews.length > 0 && (
            <ul className="mt-3 flex flex-col gap-3">
              {request.reviews.map((r) => (
                <li key={r.id} className="flex gap-3">
                  <Avatar name={r.reviewer.name} userId={r.reviewer.id} version={r.reviewer.avatarVersion} size="sm" />
                  <div>
                    <p className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold">{r.reviewerId === user.id ? "You" : r.reviewer.name}</span>
                      <Stars rating={r.rating} />
                    </p>
                    {r.comment && <p className="mt-0.5 text-sm">{r.comment}</p>}
                    {r.tags && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {r.tags.split(",").map((t) => (
                          <Badge key={t}>{t}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {!iReviewed && other && (
            <div className={request.reviews.length > 0 ? "mt-5 border-t border-line pt-5" : "mt-3"}>
              <RatingForm requestId={request.id} revieweeName={other.name} asSeeker={isSeeker} />
            </div>
          )}
          {isSeeker && (
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              {iEndorsed ? (
                <Badge tone="loom" icon={<ThumbsUp className="size-3.5" />}>
                  You endorsed {providerFirst}&apos;s {request.skill.name}
                </Badge>
              ) : (
                <form action={endorseSkill} className="flex flex-wrap items-center gap-3">
                  <input type="hidden" name="requestId" value={request.id} />
                  <Button type="submit" variant="secondary">
                    <ThumbsUp className="size-4" /> Endorse {providerFirst}&apos;s {request.skill.name}
                  </Button>
                  <span className="text-sm text-muted">Two endorsements from real clients verify a skill.</span>
                </form>
              )}
            </div>
          )}
        </Panel>
      )}

      {/* Seeker: offers from providers */}
      {isSeeker && status === "OPEN" && offers.length > 0 && (
        <Panel className="border-turmeric-100 ring-2 ring-turmeric-50">
          <PanelTitle>People offering to help</PanelTitle>
          <ul className="mt-3 divide-y divide-line">
            {offers.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
                <Avatar name={m.provider.name} userId={m.provider.id} version={m.provider.avatarVersion} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link href={`/providers/${m.provider.id}`} className="font-medium hover:text-loom-600">
                    {m.provider.name}
                  </Link>
                  <p className="text-xs text-muted">Match score {Math.round(m.score)}</p>
                </div>
                <ActionButton requestId={request.id} action="ACCEPT_OFFER" providerId={m.providerId} size="sm">
                  Accept offer
                </ActionButton>
                <ActionButton requestId={request.id} action="DECLINE_OFFER" providerId={m.providerId} size="sm" variant="ghost">
                  Decline
                </ActionButton>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {isSeeker && status === "OPEN" && request.matches.some((m) => m.status !== "OFFERED") && (
        <Panel>
          <PanelTitle>People you&apos;ve contacted</PanelTitle>
          <ul className="mt-3 divide-y divide-line">
            {request.matches
              .filter((m) => m.status !== "OFFERED")
              .map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-3">
                  <Avatar name={m.provider.name} userId={m.provider.id} version={m.provider.avatarVersion} size="sm" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/providers/${m.provider.id}`} className="font-medium hover:text-loom-600">
                      {m.provider.name}
                    </Link>
                    <p className="text-xs text-muted">
                      Match score {Math.round(m.score)}, {formatDistanceToNow(m.createdAt, { addSuffix: true })}
                    </p>
                  </div>
                  <Badge tone={MATCH_STATUS[m.status as MatchStatus].tone}>{MATCH_STATUS[m.status as MatchStatus].label}</Badge>
                </li>
              ))}
          </ul>
        </Panel>
      )}

      {isSeeker && status === "OPEN" && (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-xl font-bold">Top matches</h2>
            <p className="text-sm text-muted">
              Ranked by skill, distance, free time, trust, verification and price. You can have up to {MAX_INVITES} invites
              waiting at once ({pendingInvites} waiting now).
            </p>
          </div>
          {ranked.length > 0 && request.mode === "IN_PERSON" && (
            <AreaMap
              height={300}
              markers={[
                { id: "request", lat: request.lat, lng: request.lng, label: "Your request", sublabel: request.locality, kind: "request" },
                ...providerMarkers(ranked),
              ]}
            />
          )}
          {ranked.length === 0 ? (
            <Panel className="text-center text-sm text-muted">
              Nobody nearby offers this yet. Try an online session instead, or check back later.
            </Panel>
          ) : (
            <ol className="stagger flex flex-col gap-3">
              {ranked.map((m, i) => {
                const already = contacted.get(m.candidate.userId);
                return (
                  <li key={m.candidate.userId} style={{ "--i": i } as CSSProperties}>
                    <ProviderCard
                      result={m}
                      rank={i + 1}
                      actions={
                        already ? (
                          <Badge tone={MATCH_STATUS[already].tone}>{MATCH_STATUS[already].label}</Badge>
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

      {isSeeker && (status === "OPEN" || status === "ACCEPTED") && (
        <div className="flex justify-end">
          <ActionButton requestId={request.id} action="CANCEL" variant="ghost" size="sm">
            Cancel this request
          </ActionButton>
        </div>
      )}

      {!isSeeker && !isProvider && !myMatch && (
        <Panel className="flex flex-wrap items-center justify-between gap-3 text-sm">
          {offersThisSkill ? (
            <>
              <span className="text-muted">
                You offer {request.skill.name}. Let {seekerFirst} know you can help; they&apos;ll see your match score.
              </span>
              <form action={offerHelp}>
                <input type="hidden" name="requestId" value={request.id} />
                <Button type="submit">
                  <HandHelping className="size-4" /> Offer to help
                </Button>
              </form>
            </>
          ) : (
            <>
              <span className="text-muted">This request is open. Add {request.skill.name} to your profile to offer help.</span>
              <LinkButton href="/profile/edit" variant="secondary" size="sm">
                Edit profile
              </LinkButton>
            </>
          )}
        </Panel>
      )}
    </main>
  );
}

function Notice({ tone, children }: { tone: "good" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "flex animate-slide-down items-center gap-2 rounded-[var(--radius-field)] bg-chili-50 px-4 py-3 text-sm text-chili-500"
          : "animate-slide-down rounded-[var(--radius-field)] bg-leaf-50 px-4 py-3 text-sm text-leaf-700"
      }
    >
      {tone === "error" && <CircleAlert className="size-4 shrink-0" />}
      {children}
    </p>
  );
}

function StepHeader({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <PanelTitle>{children}</PanelTitle>
    </div>
  );
}

function PersonLine({ label, person }: { label: string; person: { id: string; name: string; headline: string; locality: string; avatarVersion: number } }) {
  return (
    <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
      <Avatar name={person.name} userId={person.id} version={person.avatarVersion} size="sm" />
      <p className="text-sm">
        <span className="text-muted">{label}: </span>
        <Link href={`/providers/${person.id}`} className="font-semibold hover:text-loom-600">
          {person.name}
        </Link>
        {person.headline && <span className="text-muted">, {person.headline}</span>}
        {person.locality && <span className="text-muted"> ({person.locality})</span>}
      </p>
    </div>
  );
}
