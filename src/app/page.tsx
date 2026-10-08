import Link from "next/link";
import type { CSSProperties } from "react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { HeroSearch } from "@/components/HeroSearch";
import { HeroWistia } from "@/components/HeroWistia";
import { CountUp, Reveal } from "@/components/motion";
import { TrendChips } from "@/components/RecommendedSection";
import { TypedHeadline } from "@/components/TypedHeadline";
import { CATEGORIES } from "@/lib/constants";
import { db } from "@/lib/db";
import { findLocality } from "@/lib/geo";
import { trendingNear } from "@/lib/recommend";
import { getSkillDocs } from "@/lib/searchQuery";
import { getCurrentUser } from "@/lib/session";

/** The headline ending cycles through real things people ask for on J-Ease. */
const HERO_PHRASES = ["fix that.", "fix your fan.", "teach guitar.", "tutor maths.", "stitch that."];

const EXAMPLE_SEARCHES = ["guitar lessons", "fan repair", "resume review", "maths tuition", "blouse stitching"];

const STEPS = [
  { title: "Create a profile", body: "Add your area, what you can do and when you're free." },
  { title: "Search or post a request", body: "Describe what you need, when, and your budget." },
  { title: "See ranked matches", body: "Each match shows why it fits: distance, free time, trust and more." },
  { title: "Provider accepts", body: "Send a request to up to three people and chat once one accepts." },
  { title: "Get it done", body: "The provider marks the work done and you confirm it." },
  { title: "Rate each other", body: "Ratings and endorsements build each person's trust score." },
];

/** Hero entrance: each line rises in turn (one orchestrated moment on load). */
const rise = (i: number) => ({ animationDelay: `${120 + i * 90}ms` }) as CSSProperties;

export default async function Home() {
  const viewer = await getCurrentUser();
  const trendOrigin = viewer?.locality ? viewer : findLocality("Gandhipuram")!;
  const trendArea = viewer?.locality || "Coimbatore";
  const [memberCount, providerCount, completedCount, skillRows, trending, catalog] = await Promise.all([
    db.user.count({ where: { onboarded: true } }),
    db.user.count({ where: { skills: { some: {} } } }),
    db.serviceRequest.count({ where: { status: "COMPLETED" } }),
    db.userSkill.findMany({ select: { skill: { select: { category: true } } } }),
    trendingNear(trendOrigin),
    getSkillDocs(),
  ]);
  const perCategory = new Map<string, number>();
  for (const row of skillRows) perCategory.set(row.skill.category, (perCategory.get(row.skill.category) ?? 0) + 1);

  return (
    <main>
      <section className="relative z-20 mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
        <div className="flex flex-col justify-center">
          <TypedHeadline
            lead="Someone two streets away can"
            phrases={HERO_PHRASES}
            className="animate-lift font-display text-[2.6rem] font-extrabold leading-[1.02] text-ink sm:text-6xl"
          />
          <p className="mt-5 max-w-lg animate-lift text-lg text-muted" style={rise(1)}>
            J-Ease finds students and neighbours across Tamil Nadu who can teach, repair or build what you need,
            and ranks them by skill, distance, free time and trust.
          </p>
          <HeroSearch skills={catalog} />
          <div
            className="relative z-0 mt-4 flex animate-rise flex-wrap gap-2 text-sm transition-opacity duration-200 peer-data-[suggesting=true]:pointer-events-none peer-data-[suggesting=true]:opacity-25"
            style={rise(3)}
          >
            {EXAMPLE_SEARCHES.map((q) => (
              <Link
                key={q}
                href={`/search?q=${encodeURIComponent(q)}`}
                className="rounded-full border border-line bg-surface/80 px-3 py-1 text-muted backdrop-blur transition-[color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-loom-200 hover:text-loom-700"
              >
                {q}
              </Link>
            ))}
          </div>
        </div>

        <HeroWistia />
      </section>

      <section className="relative z-0 border-y border-line bg-surface/80 backdrop-blur">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 divide-line px-4 sm:grid-cols-4 sm:divide-x sm:px-6">
          {[
            { n: memberCount, label: "people on J-Ease" },
            { n: providerCount, label: "people offering skills" },
            { n: CATEGORIES.length, label: "kinds of help" },
            { n: completedCount, label: "jobs completed" },
          ].map((s) => (
            <div key={s.label} className="px-4 py-6 text-center">
              <p className="font-display text-3xl font-bold text-loom-700">
                <CountUp value={s.n} />
              </p>
              <p className="text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-bold">Browse by kind of help</h2>
        <Reveal stagger className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Link
              key={c}
              href={`/search?cat=${encodeURIComponent(c)}`}
              style={{ "--i": i } as CSSProperties}
              className="lift group flex items-center gap-3 rounded-[var(--radius-field)] border border-line bg-surface p-4"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-loom-50 text-loom-600 transition-[background-color,color,transform] duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-brand group-hover:text-white">
                <CategoryIcon category={c} className="size-5" />
              </span>
              <span>
                <span className="block font-semibold">{c}</span>
                <span className="text-xs text-muted">{perCategory.get(c) ?? 0} offers</span>
              </span>
            </Link>
          ))}
        </Reveal>
      </section>

      {trending.trends.length > 0 && (
        <Reveal as="section" className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
          <h2 className="text-2xl font-bold">Trending near {trendArea}</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Most requested within 5 km in the last {trending.days} days.</p>
          <TrendChips trends={trending.trends} />
        </Reveal>
      )}

      <section className="relative overflow-hidden bg-brand-deep text-white">
        {/* A loose weave of light threads behind the steps. */}
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]" preserveAspectRatio="none" viewBox="0 0 1200 400">
          {[60, 140, 220, 300].map((y, i) => (
            <path key={y} d={`M0 ${y} C 300 ${y - 60}, 600 ${y + 60}, 1200 ${y - 20}`} stroke={i % 2 ? "#f0b740" : "#ffffff"} strokeWidth="1.2" fill="none" />
          ))}
        </svg>
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold">How a request works</h2>
          <Reveal as="ol" stagger className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4" style={{ "--i": i } as CSSProperties}>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-turmeric-400 font-display font-bold text-[#1d1606] shadow-[0_0_0_4px_rgb(240_183_64/0.18)]">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="text-sm text-white/75">{s.body}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>
    </main>
  );
}
