import Link from "next/link";
import { Search } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ScoreMeter } from "@/components/ScoreMeter";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { CATEGORIES } from "@/lib/constants";
import { db } from "@/lib/db";
import { TrendChips } from "@/components/RecommendedSection";
import { findLocality } from "@/lib/geo";
import { findDemoMatches, meterParts, summaryReasons } from "@/lib/matchQuery";
import { trendingNear } from "@/lib/recommend";
import { getCurrentUser } from "@/lib/session";

const EXAMPLE_SEARCHES = ["guitar lessons", "fan repair", "resume review", "maths tuition", "blouse stitching"];

const STEPS = [
  { title: "Create a profile", body: "Add your area, what you can do and when you're free." },
  { title: "Search or post a request", body: "Describe what you need, when, and your budget." },
  { title: "See ranked matches", body: "Each match shows why it fits: distance, free time, trust and more." },
  { title: "Provider accepts", body: "Send a request to up to three people and chat once one accepts." },
  { title: "Get it done", body: "The provider marks the work done and you confirm it." },
  { title: "Rate each other", body: "Ratings and endorsements build each person's trust score." },
];

export default async function Home() {
  const viewer = await getCurrentUser();
  const trendOrigin = viewer?.locality ? viewer : findLocality("Gandhipuram")!;
  const trendArea = viewer?.locality || "Gandhipuram";
  const [providerCount, completedCount, skillRows, preview, trending] = await Promise.all([
    db.user.count({ where: { skills: { some: {} } } }),
    db.serviceRequest.count({ where: { status: "COMPLETED" } }),
    db.userSkill.findMany({ select: { skill: { select: { category: true } } } }),
    // The live engine ranking the showcase request, not a mock-up.
    findDemoMatches(3),
    trendingNear(trendOrigin),
  ]);
  const perCategory = new Map<string, number>();
  for (const row of skillRows) perCategory.set(row.skill.category, (perCategory.get(row.skill.category) ?? 0) + 1);

  return (
    <main>
      <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
        <div className="flex flex-col justify-center">
          <h1 className="font-display text-5xl font-extrabold leading-[1.02] text-ink sm:text-6xl">
            Someone two streets away can fix that.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            J-Ease finds students and neighbours in Coimbatore who can teach, repair or build what you need, and
            ranks them by skill, distance, free time and trust.
          </p>
          <form action="/search" className="mt-8 flex max-w-lg gap-2">
            <label htmlFor="hero-q" className="sr-only">
              What do you need help with?
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="hero-q"
                name="q"
                placeholder="What do you need help with?"
                className="h-12 w-full rounded-[var(--radius-field)] border border-line bg-white pl-9 pr-3 text-base shadow-sm focus:border-loom-400 focus:outline-none focus:ring-2 focus:ring-loom-100"
              />
            </div>
            <Button type="submit" size="lg">
              Search
            </Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            {EXAMPLE_SEARCHES.map((q) => (
              <Link
                key={q}
                href={`/search?q=${encodeURIComponent(q)}`}
                className="rounded-full border border-line bg-white px-3 py-1 text-muted hover:border-loom-200 hover:text-loom-700"
              >
                {q}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-3 -z-10 rotate-2 rounded-[28px] bg-loom-600" aria-hidden />
          <div className="rounded-[var(--radius-panel)] border border-line bg-white p-5 shadow-xl">
            <p className="text-sm text-muted">Live ranking for an example request</p>
            <p className="font-display text-lg font-semibold">Beginner guitar lessons, Saturday 10 am</p>
            <p className="text-sm text-muted">Near Peelamedu, budget ₹300/hr</p>
            <ol className="mt-5 flex flex-col gap-4">
              {preview.map((m, i) => (
                <li key={m.candidate.userId}>
                  <Link href={`/providers/${m.candidate.userId}`} className="group flex items-start gap-3">
                    <span className="mt-2 w-4 text-sm font-semibold text-muted">{i + 1}</span>
                    <Avatar name={m.candidate.name} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold group-hover:text-loom-600">{m.candidate.name}</p>
                      <p className="truncate text-xs text-muted">{summaryReasons(m, 3).join(", ")}</p>
                      <ScoreMeter parts={meterParts(m)} score={m.score} className="mt-2" />
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-3 divide-x divide-line px-4 sm:px-6">
          {[
            { n: providerCount, label: "people offering skills" },
            { n: CATEGORIES.length, label: "kinds of help" },
            { n: completedCount, label: "jobs completed" },
          ].map((s) => (
            <div key={s.label} className="px-4 py-6 text-center">
              <p className="font-display text-3xl font-bold text-loom-700">{s.n}</p>
              <p className="text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-bold">Browse by kind of help</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={`/search?cat=${encodeURIComponent(c)}`}
              className="group flex items-center gap-3 rounded-[var(--radius-field)] border border-line bg-white p-4 hover:border-loom-200"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-loom-50 text-loom-600 group-hover:bg-loom-600 group-hover:text-white">
                <CategoryIcon category={c} className="size-5" />
              </span>
              <span>
                <span className="block font-semibold">{c}</span>
                <span className="text-xs text-muted">{perCategory.get(c) ?? 0} offers</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {trending.trends.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
          <h2 className="text-2xl font-bold">Trending near {trendArea}</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Most requested within 5 km in the last {trending.days} days.</p>
          <TrendChips trends={trending.trends} />
        </section>
      )}

      <section className="bg-loom-700 text-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold">How a request works</h2>
          <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-turmeric-400 font-display font-bold text-ink">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="text-sm text-loom-100">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
