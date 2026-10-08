/**
 * Builds the showcase dataset as plain data (no database), deterministically from a seed:
 * ~150 helpers spread across Tamil Nadu covering every skill, with a realistic history of
 * completed jobs, reviews, endorsements, quiz badges and open requests.
 */
import { BLOCKS } from "../../src/lib/availability";
import { CATEGORIES, REVIEW_TAGS, type Category, type UserMode } from "../../src/lib/constants";
import { LOCALITIES, distanceKm, type Locality } from "../../src/lib/geo";
import { QUIZZES } from "../data/quizzes";
import { SKILLS, type SkillSeed } from "../data/skills";
import {
  CATEGORY_PROFILES,
  COLLEGES,
  DEGREES,
  FIRST_NAMES,
  LAST_NAMES,
  OPEN_REQUEST_TEMPLATES,
  REVIEW_COMMENTS,
  SEEKER_REPLIES,
} from "./content";

export type PlanUser = {
  key: string;
  name: string;
  email: string;
  locality: string;
  region: string;
  lat: number;
  lng: number;
  headline: string;
  bio: string;
  radiusKm: number;
  mode: UserMode;
  skills: { slug: string; level: number; rate: number; years: number; description: string; quizPassed: boolean }[];
  availability: string[];
  createdDaysAgo: number;
};

export type PlanJob = {
  seeker: string;
  provider: string;
  slug: string;
  title: string;
  rating: number;
  tags: string;
  comment: string;
  reply: { rating: number; comment: string };
  endorse: boolean;
  ageDays: number;
};

export type PlanOpenRequest = {
  seeker: string;
  slug: string;
  title: string;
  description: string;
  dow: number;
  startMin: number;
  budget: number | null;
  urgency: "LOW" | "NORMAL" | "HIGH";
  mode: "IN_PERSON" | "ONLINE";
  ageDays: number;
};

export type ShowcasePlan = { users: PlanUser[]; jobs: PlanJob[]; openRequests: PlanOpenRequest[]; dropped: { provider: string; seeker: string; slug: string; ageDays: number }[] };

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Services people look for most often, in priority order. */
export const EVERYDAY_SKILLS = [
  "plumbing", "electrical", "mathematics", "spoken-english", "phone-repair", "tailoring", "yoga", "ac-service",
  "laptop-repair", "deep-cleaning", "bike-repair", "fitness", "cooking", "carpentry", "bridal-makeup", "homework-help",
  "appliance-repair", "physics", "python", "guitar", "car-driving", "pest-control", "haircut", "babysitting", "photography",
];

/** How many of EVERYDAY_SKILLS each hub gets locally (Coimbatore/Chennai are regions, the rest towns). */
export const HUB_COVERAGE: [string, number][] = [
  ["Coimbatore", 25],
  ["Chennai", 25],
  ["Madurai", 8],
  ["Tiruchirappalli", 6],
  ["Salem", 6],
];

const BIG_TOWNS = new Set(["Madurai", "Tiruchirappalli", "Salem", "Tiruppur", "Erode", "Vellore", "Tirunelveli", "Thoothukudi", "Thanjavur", "Hosur"]);

export function buildShowcasePlan(seed = 2026, helperCount = 150, jobCount = 420): ShowcasePlan {
  const rand = rng(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const between = (min: number, max: number) => min + rand() * (max - min);
  const int = (min: number, max: number) => Math.floor(between(min, max + 1));
  const shuffle = <T>(list: T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const fill = (tpl: string, vars: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

  // Where people live: bigger cities get more helpers, but every town gets someone.
  const weighted: Locality[] = [];
  for (const l of LOCALITIES) {
    const w = l.region === "Coimbatore" || l.region === "Chennai" ? 3 : BIG_TOWNS.has(l.name) ? 3 : 1;
    for (let i = 0; i < w; i++) weighted.push(l);
  }
  // Every locality once, then the rest weighted toward cities; make sure each hub has enough residents.
  const homes = shuffle([...LOCALITIES, ...shuffle(weighted)]).slice(0, helperCount);
  for (const [hub, depth] of HUB_COVERAGE) {
    const inHub = (l: Locality) => l.region === hub || l.name === hub;
    const hubLocalities = LOCALITIES.filter(inHub);
    let have = homes.filter(inHub).length;
    for (let i = homes.length - 1; i >= 0 && have < depth; i--) {
      // Swap out residents of over-represented minor towns (never the last one in a town).
      const h = homes[i];
      if (inHub(h) || HUB_COVERAGE.some(([other]) => h.region === other || h.name === other)) continue;
      if (homes.filter((x) => x.name === h.name).length < 2) continue;
      homes[i] = hubLocalities[have % hubLocalities.length];
      have++;
    }
  }

  // Everyday services get a local helper in the big cities first; then every other
  // skill gets at least one helper somewhere. Extra skills stay within the main category.
  const bySlug = new Map(SKILLS.map((sk) => [sk.slug, sk]));
  const primary: (SkillSeed | undefined)[] = new Array(helperCount).fill(undefined);
  const used = new Set<string>();
  for (const [hub, depth] of HUB_COVERAGE) {
    const residents = homes.map((h, i) => ({ h, i })).filter(({ h, i }) => primary[i] === undefined && (h.region === hub || h.name === hub));
    EVERYDAY_SKILLS.slice(0, depth).forEach((slug, n) => {
      const slot = residents[n];
      if (!slot) return;
      primary[slot.i] = bySlug.get(slug)!;
      used.add(slug);
    });
  }
  const skillQueue = shuffle(SKILLS.filter((sk) => !used.has(sk.slug)));
  let next = 0;
  for (let i = 0; i < helperCount; i++) if (!primary[i]) primary[i] = skillQueue[next++ % skillQueue.length];
  const leftovers = skillQueue.slice(next);

  const usedNames = new Set<string>();
  const users: PlanUser[] = homes.map((home, i) => {
    let name = "";
    do name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    while (usedNames.has(name));
    usedNames.add(name);

    const main = primary[i]!;
    const profile = CATEGORY_PROFILES[main.category];
    const sameCategory = SKILLS.filter((sk) => sk.category === main.category && sk.slug !== main.slug);
    const extras = shuffle(sameCategory).slice(0, rand() < 0.55 ? int(1, 2) : 0);
    const isStudent = rand() < profile.studentShare;
    const years = isStudent ? int(1, 4) : int(3, 22);
    const vars = { college: pick(COLLEGES), degree: pick(DEGREES), years: String(years), area: home.name, skill: main.name };

    const skillRows = [main, ...extras].map((sk, idx) => {
      const p = CATEGORY_PROFILES[sk.category];
      const free = p.freeShare && rand() < p.freeShare;
      const level = idx === 0 ? (isStudent ? int(3, 4) : int(3, 5)) : int(2, 4);
      const rate = free ? 0 : Math.round(between(p.rate[0], p.rate[1]) / 50) * 50;
      return {
        slug: sk.slug,
        level,
        rate,
        years: Math.max(1, idx === 0 ? years : Math.ceil(years / 2)),
        description: fill(pick(p.descriptions), { ...vars, skill: sk.name }),
        quizPassed: !!QUIZZES[sk.slug] && level >= 4 && rand() < 0.55,
      };
    });

    // Weekly free time: students → evenings + weekends; others → working-hour blocks.
    const days = isStudent ? [0, 6, ...shuffle([1, 2, 3, 4, 5]).slice(0, int(1, 3))] : shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, int(3, 6));
    const blocks = isStudent ? ["evening", "morning"] : shuffle(BLOCKS.map((b) => b.key)).slice(0, int(1, 2));
    const availability = days.flatMap((d) => blocks.map((b) => `${d}:${b}`));

    return {
      key: `sc${i + 1}`,
      name,
      email: `showcase-${i + 1}@showcase.jease.invalid`,
      locality: home.name,
      region: home.region,
      lat: home.lat + between(-0.012, 0.012),
      lng: home.lng + between(-0.012, 0.012),
      headline: fill(pick(profile.headlines), vars),
      bio: `${fill(pick(profile.bios), vars)} ${fill(pick(CATEGORY_PROFILES[main.category].bios), vars)}`.trim(),
      radiusKm: profile.mode === "ONLINE" ? 15 : int(6, 18),
      mode: profile.mode,
      skills: skillRows,
      availability,
      createdDaysAgo: int(30, 400),
    };
  });

  // Skills that didn't get a main helper join someone in the same category (or anyone).
  for (const sk of leftovers) {
    if (users.some((u) => u.skills.some((x) => x.slug === sk.slug))) continue; // already offered as someone's extra skill
    const pool = users.filter((u) => SKILLS.find((x) => x.slug === u.skills[0].slug)!.category === sk.category && u.skills.length < 3);
    const u = pool.length ? pick(pool) : pick(users);
    const p = CATEGORY_PROFILES[sk.category];
    u.skills.push({
      slug: sk.slug,
      level: int(3, 4),
      rate: Math.round(between(p.rate[0], p.rate[1]) / 50) * 50,
      years: int(1, 8),
      description: fill(pick(p.descriptions), { skill: sk.name, area: u.locality, years: "", college: "", degree: "" }),
      quizPassed: false,
    });
  }

  // Completed jobs: each helper has a "quality" that shapes their ratings; clients come from nearby.
  const quality = new Map(users.map((u) => [u.key, between(3.7, 5)]));
  const jobs: PlanJob[] = [];
  const endorsed = new Set<string>();
  const popularity = users.map((u) => ({ u, w: 0.3 + rand() * 1.7 }));
  const totalW = popularity.reduce((s, p) => s + p.w, 0);
  const pickProvider = () => {
    let r = rand() * totalW;
    for (const p of popularity) if ((r -= p.w) <= 0) return p.u;
    return popularity[0].u;
  };
  for (let i = 0; i < jobCount; i++) {
    const provider = pickProvider();
    const nearby = users.filter((u) => u.key !== provider.key && distanceKm(u, provider) <= Math.max(provider.radiusKm, 8));
    const seeker = nearby.length ? pick(nearby) : [...users].filter((u) => u.key !== provider.key).sort((a, b) => distanceKm(a, provider) - distanceKm(b, provider))[0];
    const skill = rand() < 0.75 ? provider.skills[0] : pick(provider.skills);
    const q = quality.get(provider.key)!;
    const roll = rand();
    const rating = roll < (q - 3.6) / 1.4 ? 5 : roll < 0.93 ? 4 : 3;
    const tags = rating >= 4 ? shuffle([...REVIEW_TAGS]).slice(0, rating === 5 ? 2 : 1).join(",") : "";
    const endorseKey = `${provider.key}:${skill.slug}:${seeker.key}`;
    const endorse = rating === 5 && rand() < 0.35 && !endorsed.has(endorseKey);
    if (endorse) endorsed.add(endorseKey);
    const skillName = SKILLS.find((x) => x.slug === skill.slug)!.name;
    jobs.push({
      seeker: seeker.key,
      provider: provider.key,
      slug: skill.slug,
      title: pick([`${skillName} help`, `${skillName} session`, `Need ${skillName.toLowerCase()}`, `${skillName} at home`]),
      rating,
      tags,
      comment: pick(REVIEW_COMMENTS[rating]),
      reply: { rating: rand() < 0.85 ? 5 : 4, comment: pick(SEEKER_REPLIES) },
      endorse,
      // A slice of recent jobs keeps "Trending near you" populated everywhere.
      ageDays: rand() < 0.25 ? between(1, 28) : between(30, 220),
    });
  }

  const dropped = users
    .filter(() => rand() < 0.08)
    .map((u) => ({ provider: u.key, seeker: pick(users.filter((x) => x.key !== u.key)).key, slug: u.skills[0].slug, ageDays: between(10, 150) }));

  // Open requests from showcase seekers in every category, so helpers get recommendations.
  const openRequests: PlanOpenRequest[] = [];
  for (const category of CATEGORIES as readonly Category[]) {
    const catSkills = SKILLS.filter((sk) => sk.category === category);
    for (let n = 0; n < 2; n++) {
      const sk = pick(catSkills);
      const seeker = pick(users);
      const p = CATEGORY_PROFILES[category];
      openRequests.push({
        seeker: seeker.key,
        slug: sk.slug,
        title: fill(pick(OPEN_REQUEST_TEMPLATES), { skill: sk.name, area: seeker.locality }),
        description: `Looking for someone reliable near ${seeker.locality}. Flexible on timing; please share your experience with ${sk.name.toLowerCase()}.`,
        dow: int(0, 6),
        startMin: pick([9, 10, 11, 15, 16, 17, 18]) * 60,
        budget: rand() < 0.8 ? Math.round(between(p.rate[0], p.rate[1]) / 50) * 50 || null : null,
        urgency: rand() < 0.2 ? "HIGH" : rand() < 0.3 ? "LOW" : "NORMAL",
        mode: p.mode === "ONLINE" ? "ONLINE" : "IN_PERSON",
        ageDays: between(0.1, 4),
      });
    }
  }

  return { users, jobs, openRequests, dropped };
}
