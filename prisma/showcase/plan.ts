/**
 * Builds the showcase dataset as plain data (no database), deterministically from a seed:
 * helpers spread across Tamil Nadu covering every skill (with several local helpers for
 * everyday services in each big city), community members who book help, and a realistic
 * history of completed jobs, reviews, endorsements, quiz badges and open requests.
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
  MEMBER_BIOS,
  MEMBER_HEADLINES,
  OPEN_REQUEST_TEMPLATES,
  REVIEW_COMMENTS,
  SEEKER_REPLIES,
} from "./content";

export type PlanUser = {
  key: string;
  kind: "helper" | "member";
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

export type ShowcasePlan = {
  users: PlanUser[];
  jobs: PlanJob[];
  openRequests: PlanOpenRequest[];
  dropped: { provider: string; seeker: string; slug: string; ageDays: number }[];
};

export type ShowcaseSize = { helpers: number; members: number; jobs: number; openPerCategory: number };
export const DEFAULT_SIZE: ShowcaseSize = { helpers: 600, members: 400, jobs: 3500, openPerCategory: 4 };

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

/**
 * Local coverage per hub: [hub, how many EVERYDAY_SKILLS, helpers per skill].
 * Coimbatore and Chennai are regions (many neighbourhoods); the rest are towns.
 */
export const HUB_COVERAGE: [string, number, number][] = [
  ["Coimbatore", 25, 3],
  ["Chennai", 25, 3],
  ["Madurai", 25, 2],
  ["Tiruchirappalli", 25, 1],
  ["Salem", 25, 1],
  ["Tiruppur", 15, 1],
  ["Erode", 15, 1],
  ["Vellore", 15, 1],
  ["Tirunelveli", 15, 1],
  ["Thanjavur", 10, 1],
  ["Thoothukudi", 10, 1],
  ["Hosur", 10, 1],
];

/** Rough population weighting for where people live. */
const TOWN_WEIGHT: Record<string, number> = {
  Madurai: 30, Tiruchirappalli: 22, Salem: 20, Tiruppur: 16, Erode: 14, Vellore: 14, Tirunelveli: 14,
  Thanjavur: 10, Thoothukudi: 10, Hosur: 10, Nagercoil: 6, Dindigul: 6, Karur: 5, Kanchipuram: 6,
};
const weightOf = (l: Locality) => (l.region === "Chennai" ? 6 : l.region === "Coimbatore" ? 5 : TOWN_WEIGHT[l.name] ?? 2);
const inHub = (hub: string) => (l: { region: string; locality?: string; name?: string }) => l.region === hub || (l.locality ?? l.name) === hub;

export function buildShowcasePlan(seed = 2026, size: ShowcaseSize = DEFAULT_SIZE): ShowcasePlan {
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

  const weighted: Locality[] = LOCALITIES.flatMap((l) => Array.from({ length: weightOf(l) }, () => l));
  const sampleHomes = (n: number) => Array.from({ length: n }, () => pick(weighted));

  // Helpers: every locality at least once, the rest by population; then top up each hub
  // so it has enough residents for its everyday-service coverage.
  const helperHomes = shuffle([...LOCALITIES, ...sampleHomes(Math.max(0, size.helpers - LOCALITIES.length))]).slice(0, size.helpers);
  for (const [hub, depth, copies] of HUB_COVERAGE) {
    const isHub = inHub(hub);
    const hubLocalities = LOCALITIES.filter((l) => isHub(l));
    const needed = depth * copies + 3;
    let have = helperHomes.filter((h) => isHub(h)).length;
    for (let i = helperHomes.length - 1; i >= 0 && have < needed; i--) {
      const h = helperHomes[i];
      if (HUB_COVERAGE.some(([other]) => inHub(other)(h))) continue;
      if (helperHomes.filter((x) => x.name === h.name).length < 2) continue; // keep every small town represented
      helperHomes[i] = hubLocalities[have % hubLocalities.length];
      have++;
    }
  }

  // Main skill per helper: hub coverage first, then every remaining skill at least once, then by demand.
  const bySlug = new Map(SKILLS.map((sk) => [sk.slug, sk]));
  const primary: (SkillSeed | undefined)[] = new Array(size.helpers).fill(undefined);
  for (const [hub, depth, copies] of HUB_COVERAGE) {
    const free = helperHomes.map((h, i) => ({ h, i })).filter(({ h, i }) => primary[i] === undefined && inHub(hub)(h));
    let n = 0;
    for (let c = 0; c < copies; c++) {
      for (const slug of EVERYDAY_SKILLS.slice(0, depth)) {
        const slot = free[n++];
        if (slot) primary[slot.i] = bySlug.get(slug)!;
      }
    }
  }
  const covered = new Set(primary.filter(Boolean).map((sk) => sk!.slug));
  const mustCover = shuffle(SKILLS.filter((sk) => !covered.has(sk.slug)));
  const popular = SKILLS.filter((sk) => EVERYDAY_SKILLS.includes(sk.slug));
  let next = 0;
  for (let i = 0; i < size.helpers; i++) {
    if (primary[i]) continue;
    primary[i] = next < mustCover.length ? mustCover[next++] : rand() < 0.35 ? pick(popular) : pick(SKILLS);
  }

  const usedNames = new Set<string>();
  const uniqueName = () => {
    for (let tries = 0; ; tries++) {
      const first = pick(FIRST_NAMES);
      const last = pick(LAST_NAMES);
      const name = tries < 20 ? `${first} ${last}` : `${first} ${String.fromCharCode(65 + int(0, 25))}. ${last}`;
      if (!usedNames.has(name)) return usedNames.add(name), name;
    }
  };

  const helpers: PlanUser[] = helperHomes.map((home, i) => {
    const name = uniqueName();
    const main = primary[i]!;
    const profile = CATEGORY_PROFILES[main.category];
    const sameCategory = SKILLS.filter((sk) => sk.category === main.category && sk.slug !== main.slug);
    const extras = shuffle(sameCategory).slice(0, rand() < 0.5 ? int(1, 2) : 0);
    const isStudent = rand() < profile.studentShare;
    const years = isStudent ? int(1, 4) : int(3, 22);
    const vars = { college: pick(COLLEGES), degree: pick(DEGREES), years: String(years), area: home.name, skill: main.name };

    const skillRows = [main, ...extras].map((sk, idx) => {
      const p = CATEGORY_PROFILES[sk.category];
      const free = p.freeShare && rand() < p.freeShare;
      const level = idx === 0 ? (isStudent ? int(3, 4) : int(3, 5)) : int(2, 4);
      return {
        slug: sk.slug,
        level,
        rate: free ? 0 : Math.round(between(p.rate[0], p.rate[1]) / 50) * 50,
        years: Math.max(1, idx === 0 ? years : Math.ceil(years / 2)),
        description: fill(pick(p.descriptions), { ...vars, skill: sk.name }),
        quizPassed: !!QUIZZES[sk.slug] && level >= 4 && rand() < 0.55,
      };
    });

    // Weekly free time: students → evenings + weekends; others → working-hour blocks.
    const days = isStudent ? [0, 6, ...shuffle([1, 2, 3, 4, 5]).slice(0, int(1, 3))] : shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, int(3, 6));
    const blocks = isStudent ? ["evening", "morning"] : shuffle(BLOCKS.map((b) => b.key)).slice(0, int(1, 2));

    return {
      key: `sc${i + 1}`,
      kind: "helper",
      name,
      email: `showcase-${i + 1}@showcase.jease.invalid`,
      locality: home.name,
      region: home.region,
      lat: home.lat + between(-0.012, 0.012),
      lng: home.lng + between(-0.012, 0.012),
      headline: fill(pick(profile.headlines), vars),
      bio: `${fill(pick(profile.bios), vars)} ${fill(pick(profile.bios), vars)}`.trim(),
      radiusKm: profile.mode === "ONLINE" ? 15 : int(6, 18),
      mode: profile.mode,
      skills: skillRows,
      availability: days.flatMap((d) => blocks.map((b) => `${d}:${b}`)),
      createdDaysAgo: int(30, 420),
    };
  });

  // Community members: people who mostly book help.
  const members: PlanUser[] = sampleHomes(size.members).map((home, i) => {
    const n = size.helpers + i + 1;
    const vars = { college: pick(COLLEGES), degree: pick(DEGREES), area: home.name };
    return {
      key: `sc${n}`,
      kind: "member",
      name: uniqueName(),
      email: `showcase-${n}@showcase.jease.invalid`,
      locality: home.name,
      region: home.region,
      lat: home.lat + between(-0.012, 0.012),
      lng: home.lng + between(-0.012, 0.012),
      headline: fill(pick(MEMBER_HEADLINES), vars),
      bio: pick(MEMBER_BIOS),
      radiusKm: int(5, 12),
      mode: "BOTH",
      skills: [],
      availability: [],
      createdDaysAgo: int(10, 380),
    };
  });
  const users = [...helpers, ...members];

  // Completed jobs: each helper has a "quality" that shapes their ratings; clients come from nearby,
  // mostly community members.
  const quality = new Map(helpers.map((u) => [u.key, between(3.7, 5)]));
  const popularity = helpers.map((u) => ({ u, w: 0.3 + rand() * 1.7 }));
  const totalW = popularity.reduce((s, p) => s + p.w, 0);
  const pickProvider = () => {
    let r = rand() * totalW;
    for (const p of popularity) if ((r -= p.w) <= 0) return p.u;
    return popularity[0].u;
  };
  const jobs: PlanJob[] = [];
  const endorsed = new Set<string>();
  for (let i = 0; i < size.jobs; i++) {
    const provider = pickProvider();
    const reach = Math.max(provider.radiusKm, 10);
    const pool = rand() < 0.75 ? members : users;
    const nearby = pool.filter((u) => u.key !== provider.key && distanceKm(u, provider) <= reach);
    const seeker = nearby.length
      ? pick(nearby)
      : users.filter((u) => u.key !== provider.key).reduce((a, b) => (distanceKm(a, provider) <= distanceKm(b, provider) ? a : b));
    const skill = rand() < 0.75 ? provider.skills[0] : pick(provider.skills);
    const q = quality.get(provider.key)!;
    const roll = rand();
    const rating = roll < (q - 3.6) / 1.4 ? 5 : roll < 0.93 ? 4 : 3;
    const endorseKey = `${provider.key}:${skill.slug}:${seeker.key}`;
    const endorse = rating === 5 && rand() < 0.35 && !endorsed.has(endorseKey);
    if (endorse) endorsed.add(endorseKey);
    const skillName = bySlug.get(skill.slug)!.name;
    jobs.push({
      seeker: seeker.key,
      provider: provider.key,
      slug: skill.slug,
      title: pick([`${skillName} help`, `${skillName} session`, `Need ${skillName.toLowerCase()}`, `${skillName} at home`]),
      rating,
      tags: rating >= 4 ? shuffle([...REVIEW_TAGS]).slice(0, rating === 5 ? 2 : 1).join(",") : "",
      comment: pick(REVIEW_COMMENTS[rating]),
      reply: { rating: rand() < 0.85 ? 5 : 4, comment: pick(SEEKER_REPLIES) },
      endorse,
      // A slice of recent jobs keeps "Trending near you" populated everywhere.
      ageDays: rand() < 0.25 ? between(1, 28) : between(30, 240),
    });
  }

  const dropped = helpers
    .filter(() => rand() < 0.08)
    .map((u) => ({ provider: u.key, seeker: pick(members).key, slug: u.skills[0].slug, ageDays: between(10, 150) }));

  // Open requests in every category, mostly from community members, so helpers get recommendations.
  const openRequests: PlanOpenRequest[] = [];
  for (const category of CATEGORIES as readonly Category[]) {
    const catSkills = SKILLS.filter((sk) => sk.category === category);
    for (let n = 0; n < size.openPerCategory; n++) {
      const sk = pick(catSkills);
      const seeker = rand() < 0.8 ? pick(members) : pick(helpers);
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
