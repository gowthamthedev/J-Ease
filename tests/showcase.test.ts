import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/lib/constants";
import { LOCALITIES, REGIONS, distanceKm } from "@/lib/geo";
import { SKILLS } from "../prisma/data/skills";
import { EVERYDAY_SKILLS, HUB_COVERAGE, buildShowcasePlan } from "../prisma/showcase/plan";

const plan = buildShowcasePlan();
const offered = new Set(plan.users.flatMap((u) => u.skills.map((s) => s.slug)));

describe("showcase dataset", () => {
  it("is deterministic", () => {
    expect(buildShowcasePlan()).toEqual(plan);
  });

  it("has about 150 unique helpers with valid profiles", () => {
    expect(plan.users).toHaveLength(150);
    expect(new Set(plan.users.map((u) => u.name)).size).toBe(150);
    expect(new Set(plan.users.map((u) => u.email)).size).toBe(150);
    for (const u of plan.users) {
      expect(u.skills.length).toBeGreaterThanOrEqual(1);
      expect(u.skills.length).toBeLessThanOrEqual(4);
      expect(u.availability.length).toBeGreaterThan(0);
      expect(LOCALITIES.some((l) => l.name === u.locality)).toBe(true);
      expect(new Set(u.skills.map((s) => s.slug)).size).toBe(u.skills.length);
    }
  });

  it("offers every skill in the catalog and every category", () => {
    for (const s of SKILLS) expect(offered.has(s.slug), s.slug).toBe(true);
    for (const c of CATEGORIES) expect(plan.openRequests.some((r) => SKILLS.find((s) => s.slug === r.slug)?.category === c), c).toBe(true);
  });

  it("has a local helper for everyday services in each big city", () => {
    for (const [hub, depth] of HUB_COVERAGE) {
      const local = plan.users.filter((u) => u.region === hub || u.locality === hub);
      for (const slug of EVERYDAY_SKILLS.slice(0, depth)) {
        expect(local.some((u) => u.skills.some((s) => s.slug === slug)), `${slug} in ${hub}`).toBe(true);
      }
    }
  });

  it("spreads helpers across Tamil Nadu", () => {
    for (const region of REGIONS) expect(plan.users.some((u) => u.region === region), region).toBe(true);
    expect(new Set(plan.users.map((u) => u.locality)).size).toBeGreaterThanOrEqual(LOCALITIES.length - 5);
  });

  it("has a realistic job history with mostly nearby clients", () => {
    expect(plan.jobs.length).toBeGreaterThanOrEqual(400);
    const users = new Map(plan.users.map((u) => [u.key, u]));
    const local = plan.jobs.filter((j) => distanceKm(users.get(j.seeker)!, users.get(j.provider)!) <= 25).length;
    expect(local / plan.jobs.length).toBeGreaterThan(0.8);
    expect(plan.jobs.every((j) => j.seeker !== j.provider)).toBe(true);
    expect(plan.jobs.some((j) => j.ageDays < 30)).toBe(true);
    const avg = plan.jobs.reduce((s, j) => s + j.rating, 0) / plan.jobs.length;
    expect(avg).toBeGreaterThan(4);
    expect(avg).toBeLessThan(4.9);
  });

  it("includes quiz-verified and endorsed skills", () => {
    expect(plan.users.some((u) => u.skills.some((s) => s.quizPassed))).toBe(true);
    expect(plan.jobs.filter((j) => j.endorse).length).toBeGreaterThan(30);
  });
});
