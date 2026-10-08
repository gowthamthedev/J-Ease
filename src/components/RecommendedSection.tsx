import type { CSSProperties } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { HandHelping, Sparkles, TrendingUp, Users } from "lucide-react";
import { offerHelp } from "@/actions/requests";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProviderCard } from "@/components/ProviderCard";
import { ReasonChips } from "@/components/ReasonChips";
import { ScoreMeter } from "@/components/ScoreMeter";
import { Button, LinkButton } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { meterParts } from "@/lib/matchQuery";
import { coBookedSkills, requestsForProvider, topRatedNearby, trendingNear } from "@/lib/recommend";
import type { CurrentUser } from "@/lib/session";

export async function RecommendedSection({ user, hasSkills }: { user: CurrentUser; hasSkills: boolean }) {
  const [forMe, coBooked, trending] = await Promise.all([
    hasSkills ? requestsForProvider(user.id) : Promise.resolve([]),
    coBookedSkills(user),
    trendingNear(user),
  ]);
  const topRated = coBooked.length === 0 ? await topRatedNearby(user) : [];

  return (
    <div className="mt-4 flex flex-col gap-8">
      {hasSkills && (
        <section>
          <SectionHeader icon={<HandHelping className="size-5" />} title="Requests you'd be great for">
            Open requests near you that match your skills, ranked by the same score seekers see.
          </SectionHeader>
          {forMe.length === 0 ? (
            <Panel className="text-sm text-muted">No open requests fit your skills and travel distance right now.</Panel>
          ) : (
            <ul className="stagger flex flex-col gap-3">
              {forMe.map(({ request, match }, i) => (
                <li key={request.id} style={{ "--i": i } as CSSProperties} className="lift rounded-[var(--radius-panel)] border border-line bg-surface p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="flex min-w-0 flex-1 gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-loom-50 text-loom-600">
                        <CategoryIcon category={request.skill.category} className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <Link href={`/requests/${request.id}`} className="font-semibold hover:text-loom-600">
                          {request.title}
                        </Link>
                        <p className="text-sm text-muted">
                          {request.skill.name} for {request.seeker.name} in {request.locality},{" "}
                          {formatDistanceToNow(request.createdAt, { addSuffix: true })}
                          {request.budget != null && `, up to ₹${request.budget}/hr`}
                        </p>
                        <ReasonChips
                          reasons={match.reasons.filter((r) => ["proximity", "availability", "price"].includes(r.key))}
                          className="mt-2"
                        />
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-3 sm:w-56">
                      <div>
                        <p className="mb-1 text-xs text-muted">Your fit</p>
                        <ScoreMeter parts={meterParts(match)} score={match.score} />
                      </div>
                      <div className="flex gap-2 sm:justify-end">
                        <LinkButton href={`/requests/${request.id}`} variant="secondary" size="sm">
                          View
                        </LinkButton>
                        <form action={offerHelp}>
                          <input type="hidden" name="requestId" value={request.id} />
                          <Button type="submit" size="sm">
                            Offer to help
                          </Button>
                        </form>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {coBooked.length > 0 ? (
        <section>
          <SectionHeader icon={<Users className="size-5" />} title="People like you also booked">
            Based on what others who booked the same things as you went on to book.
          </SectionHeader>
          <div className="flex flex-col gap-5">
            {coBooked.map((c) => (
              <div key={c.skill.id}>
                <p className="mb-2 text-sm">
                  <span className="font-semibold">{c.people}</span> {c.people === 1 ? "person" : "people"} who booked{" "}
                  <span className="font-medium text-loom-700">{c.because.name}</span> also booked{" "}
                  <Link href={`/search?q=${encodeURIComponent(c.skill.name)}`} className="font-semibold text-loom-700 hover:underline">
                    {c.skill.name}
                  </Link>
                </p>
                {c.providers.length === 0 ? (
                  <p className="text-sm text-muted">Nobody nearby offers {c.skill.name} yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {c.providers.map((p) => (
                      <ProviderCard
                        key={p.candidate.userId}
                        result={p}
                        actions={
                          <LinkButton href={`/requests/new?provider=${p.candidate.userId}&skill=${p.candidate.skill.skillId}`} size="sm">
                            Request
                          </LinkButton>
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : (
        topRated.length > 0 && (
          <section>
            <SectionHeader icon={<Sparkles className="size-5" />} title="Top-rated near you">
              Book something and we&apos;ll start suggesting what people like you book next.
            </SectionHeader>
            <div className="flex flex-col gap-2">
              {topRated.map((p) => (
                <ProviderCard
                  key={p.candidate.userId}
                  result={p}
                  actions={
                    <LinkButton href={`/requests/new?provider=${p.candidate.userId}&skill=${p.candidate.skill.skillId}`} size="sm">
                      Request
                    </LinkButton>
                  }
                />
              ))}
            </div>
          </section>
        )
      )}

      {trending.trends.length > 0 && (
        <section>
          <SectionHeader icon={<TrendingUp className="size-5" />} title={`Trending near ${user.locality || "you"}`}>
            Most requested within 5 km in the last {trending.days} days.
          </SectionHeader>
          <TrendChips trends={trending.trends} />
        </section>
      )}
    </div>
  );
}

export function TrendChips({ trends }: { trends: { skill: { id: string; name: string; category: string }; count: number }[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {trends.map((t, i) => (
        <li key={t.skill.id}>
          <Link
            href={`/search?q=${encodeURIComponent(t.skill.name)}`}
            className="flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-3 text-sm hover:border-loom-200"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-loom-50 text-loom-600">
              <CategoryIcon category={t.skill.category} className="size-4" />
            </span>
            <span className="font-medium">{t.skill.name}</span>
            <span className="text-xs text-muted">
              {i === 0 ? "most requested" : `${t.count} request${t.count === 1 ? "" : "s"}`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function SectionHeader({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <span className="text-loom-600">{icon}</span>
        {title}
      </h2>
      <p className="text-sm text-muted">{children}</p>
    </div>
  );
}
