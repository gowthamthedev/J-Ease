import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { BadgeCheck, CalendarCheck, MapPin, PartyPopper, Pencil, Route } from "lucide-react";
import { quizSkillIds } from "@/lib/quiz";
import { trustFor } from "@/lib/stats";
import { TrustBreakdown } from "@/components/TrustBreakdown";
import { AvailabilityGrid } from "@/components/AvailabilityGrid";
import { AreaMap } from "@/components/map/AreaMap";
import { CategoryIcon } from "@/components/CategoryIcon";
import { RatingSummary, Stars } from "@/components/Stars";
import { TrustScoreRing } from "@/components/TrustScoreRing";
import { VerificationBadge } from "@/components/VerificationBadge";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Panel, PanelTitle } from "@/components/ui/Panel";
import { slotsToBlocks } from "@/lib/availability";
import { LEVEL_LABELS, MODE_LABELS, type UserMode } from "@/lib/constants";
import { db } from "@/lib/db";
import { approximate, distanceKm, formatKm } from "@/lib/geo";
import { getCurrentUser } from "@/lib/session";

export default async function ProviderPage(props: PageProps<"/providers/[id]">) {
  const [{ id }, searchParams, viewer] = await Promise.all([props.params, props.searchParams, getCurrentUser()]);

  const person = await db.user.findUnique({
    where: { id },
    include: {
      skills: { include: { skill: true }, orderBy: { level: "desc" } },
      availability: true,
      photos: { select: { id: true, caption: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!person) notFound();

  const reviews = await db.review.findMany({
    where: { revieweeId: id, request: { providerId: id } },
    include: { reviewer: { select: { id: true, name: true, avatarVersion: true } }, request: { select: { skill: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  const isSelf = viewer?.id === person.id;
  const quizIds = isSelf ? await quizSkillIds() : new Set<string>();
  const trust = await trustFor(db, person.id);
  // Others see an approximate spot; you see your exact pin.
  const shownPoint = isSelf ? { lat: person.lat, lng: person.lng } : approximate(person);
  const distance = viewer && !isSelf ? distanceKm(viewer, person) : null;
  const firstName = person.name.split(" ")[0];
  const requestHref = (skillId?: string) =>
    `/requests/new?provider=${person.id}${skillId ? `&skill=${skillId}` : ""}`;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      {isSelf && searchParams.welcome && (
        <div className="flex items-center gap-3 rounded-[var(--radius-panel)] border border-leaf-100 bg-leaf-50 p-4 text-leaf-700">
          <PartyPopper className="size-5 shrink-0" />
          <p className="text-sm">
            Your profile is live. This is what other people see when you show up in their matches.
          </p>
        </div>
      )}

      <section className="flex flex-col gap-6 rounded-[var(--radius-panel)] border border-line bg-surface p-6 sm:flex-row sm:items-center">
        <Avatar name={person.name} userId={person.id} version={person.avatarVersion} size="xl" />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold">{person.name}</h1>
          {person.headline && <p className="mt-1 text-muted">{person.headline}</p>}
          {person.isSample && (
            <p className="mt-1 text-xs text-muted">Showcase profile for the J-Ease demo. Replies automatically.</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4" /> {person.locality || "Area not set"}
            </span>
            {distance !== null && (
              <span className="inline-flex items-center gap-1">
                <Route className="size-4" /> {formatKm(distance)} from you
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <CalendarCheck className="size-4" /> {person.completedCount} jobs done
            </span>
            <RatingSummary avg={person.ratingAvg} count={person.ratingCount} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="loom">{MODE_LABELS[person.mode as UserMode] ?? person.mode}</Badge>
            <Badge>Travels up to {person.radiusKm} km</Badge>
          </div>
        </div>
        <div className="flex flex-row items-center gap-4 sm:flex-col sm:items-end">
          <TrustScoreRing score={person.trustScore} size={84} />
          {isSelf ? (
            <LinkButton href="/profile/edit" variant="secondary">
              <Pencil className="size-4" /> Edit profile
            </LinkButton>
          ) : (
            person.skills.length > 0 && <LinkButton href={requestHref()}>Request {firstName}</LinkButton>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          {person.bio && (
            <Panel>
              <PanelTitle>About</PanelTitle>
              <p className="mt-2 whitespace-pre-line text-muted">{person.bio}</p>
            </Panel>
          )}

          <Panel id="skills" className="scroll-mt-24">
            <PanelTitle>Skills</PanelTitle>
            {person.skills.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                {isSelf ? "You haven't listed any skills yet. Add one so people can find you." : `${firstName} is here to find help, not offer it.`}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {person.skills.map((s) => (
                  <li key={s.id} className="flex flex-col gap-3 py-4 first:pt-1 sm:flex-row sm:items-start">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-loom-50 text-loom-600">
                      <CategoryIcon category={s.skill.category} className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{s.skill.name}</h3>
                        <VerificationBadge quizPassed={s.quizPassed} endorsements={s.endorsementCount} />
                      </div>
                      <p className="text-sm text-muted">
                        {LEVEL_LABELS[s.level]} · {s.yearsExp} yr{s.yearsExp === 1 ? "" : "s"} experience ·{" "}
                        <span className="font-medium text-ink">
                          {s.ratePerHour === 0 ? "Free" : `₹${s.ratePerHour}/hr`}
                        </span>
                      </p>
                      {s.description && <p className="mt-1 text-sm">{s.description}</p>}
                    </div>
                    {!isSelf && (
                      <LinkButton href={requestHref(s.skillId)} variant="secondary" size="sm">
                        Request
                      </LinkButton>
                    )}
                    {isSelf && !s.quizPassed && quizIds.has(s.skillId) && (
                      <LinkButton href={`/verify/${s.id}`} variant="secondary" size="sm">
                        <BadgeCheck className="size-4" /> Take quiz
                      </LinkButton>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {(person.photos.length > 0 || isSelf) && (
            <Panel>
              <PanelTitle>Work photos</PanelTitle>
              {person.photos.length === 0 ? (
                <p className="mt-2 text-sm text-muted">
                  Show people what you do.{" "}
                  <Link href="/profile/edit#photos" className="font-semibold text-loom-600 hover:underline">
                    Add up to 4 photos
                  </Link>
                </p>
              ) : (
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {person.photos.map((p) => (
                    <li key={p.id}>
                      <a href={`/api/photos/${p.id}`} target="_blank" rel="noopener" className="block overflow-hidden rounded-[var(--radius-field)] border border-line">
                        <Image src={`/api/photos/${p.id}`} alt={p.caption || `Work by ${person.name}`} width={240} height={240} unoptimized className="aspect-square w-full object-cover transition hover:scale-105" />
                      </a>
                      {p.caption && <p className="mt-1 truncate text-xs text-muted">{p.caption}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}

          <Panel>
            <PanelTitle>Reviews</PanelTitle>
            {reviews.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No reviews yet. New people get a small boost in matches.</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-4">
                {reviews.map((r) => (
                  <li key={r.id} className="flex gap-3">
                    <Avatar name={r.reviewer.name} userId={r.reviewer.id} version={r.reviewer.avatarVersion} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-sm">
                        <span className="font-semibold">{r.reviewer.name}</span>
                        <Stars rating={r.rating} />
                        <span className="text-muted">
                          {r.request.skill.name} · {formatDistanceToNow(r.createdAt, { addSuffix: true })}
                        </span>
                      </div>
                      {r.comment && <p className="mt-1 text-sm">{r.comment}</p>}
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
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          <Panel>
            <PanelTitle>How the trust score is built</PanelTitle>
            <div className="mt-3">
              <TrustBreakdown input={trust.input} parts={trust.parts} bayes={trust.bayes} score={trust.score} />
            </div>
          </Panel>
          <Panel>
            <PanelTitle>Usually free</PanelTitle>
            <div className="mt-3">
              <AvailabilityGrid value={slotsToBlocks(person.availability)} readOnly />
            </div>
          </Panel>
          {person.locality && (
            <Panel>
              <PanelTitle>Area</PanelTitle>
              <p className="mb-3 mt-1 text-sm text-muted">
                Around {person.locality}. The circle shows how far {isSelf ? "you" : firstName} will travel.
              </p>
              <AreaMap
                height={240}
                markers={[
                  { id: person.id, ...shownPoint, label: person.name, sublabel: person.locality, kind: "request" },
                  ...(viewer && !isSelf
                    ? [{ id: "viewer", lat: viewer.lat, lng: viewer.lng, label: "You", sublabel: viewer.locality, kind: "origin" as const }]
                    : []),
                ]}
                circle={{ ...shownPoint, radiusKm: person.radiusKm }}
              />
            </Panel>
          )}
        </div>
      </div>
    </main>
  );
}
