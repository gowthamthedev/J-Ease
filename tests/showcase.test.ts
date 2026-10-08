import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/lib/constants";
import { LOCALITIES, REGIONS, distanceKm } from "@/lib/geo";
import { SKILLS } from "../prisma/data/skills";
import { DEFAULT_SIZE, EVERYDAY_SKILLS, HUB_COVERAGE, buildShowcasePlan } from "../prisma/showcase/plan";

const plan = buildShowcasePlan();
const helpers = plan.users.filter((u) => u.kind === "helper");
const members = plan.users.filter((u) => u.kind === "member");
const offered = new Set(helpers.flatMap((u) => u.skills.map((s) => s.slug)));

describe("showcase dataset", () => {
  it("is deterministic", () => {
    expect(buildShowcasePlan()).toEqual(plan);
  });

  it("has about 1,000 unique people: helpers and community members", () => {
    expect(helpers).toHaveLength(DEFAULT_SIZE.helpers);
    expect(members).toHaveLength(DEFAULT_SIZE.members);
    expect(new Set(plan.users.map((u) => u.name)).size).toBe(plan.users.length);
    expect(new Set(plan.users.map((u) => u.email)).size).toBe(plan.users.length);
    for (const u of helpers) {
      expect(u.skills.length).toBeGreaterThanOrEqual(1);
      expect(u.skills.length).toBeLessThanOrEqual(3);
      expect(u.availability.length).toBeGreaterThan(0);
      expect(new Set(u.skills.map((s) => s.slug)).size).toBe(u.skills.length);
    }
    for (const u of plan.users) expect(LOCALITIES.some((l) => l.name === u.locality)).toBe(true);
    expect(members.every((u) => u.skills.length === 0)).toBe(true);
  });

  it("offers every skill in the catalog and has open requests in every category", () => {
    for (const s of SKILLS) expect(offered.has(s.slug), s.slug).toBe(true);
    for (const c of CATEGORIES) expect(plan.openRequests.some((r) => SKILLS.find((s) => s.slug === r.slug)?.category === c), c).toBe(true);
  });

  it("has several local helpers for everyday services in each big city", () => {
    for (const [hub, depth, copies] of HUB_COVERAGE) {
      const local = helpers.filter((u) => u.region === hub || u.locality === hub);
      for (const slug of EVERYDAY_SKILLS.slice(0, depth)) {
        const count = local.filter((u) => u.skills.some((s) => s.slug === slug)).length;
        expect(count, `${slug} in ${hub}`).toBeGreaterThanOrEqual(copies);
      }
    }
  });

  it("spreads people across all of Tamil Nadu", () => {
    for (const region of REGIONS) expect(plan.users.some((u) => u.region === region), region).toBe(true);
    expect(new Set(plan.users.map((u) => u.locality)).size).toBe(LOCALITIES.length);
  });

  it("has a large, realistic job history with mostly nearby clients", () => {
    expect(plan.jobs.length).toBe(DEFAULT_SIZE.jobs);
    const byKey = new Map(plan.users.map((u) => [u.key, u]));
    const local = plan.jobs.filter((j) => distanceKm(byKey.get(j.seeker)!, byKey.get(j.provider)!) <= 25).length;
    expect(local / plan.jobs.length).toBeGreaterThan(0.85);
    expect(plan.jobs.every((j) => j.seeker !== j.provider && byKey.get(j.provider)!.kind === "helper")).toBe(true);
    expect(plan.jobs.some((j) => j.ageDays < 30)).toBe(true);
    const avg = plan.jobs.reduce((s, j) => s + j.rating, 0) / plan.jobs.length;
    expect(avg).toBeGreaterThan(4);
    expect(avg).toBeLessThan(4.9);
  });

  it("includes quiz-verified and endorsed skills", () => {
    expect(helpers.filter((u) => u.skills.some((s) => s.quizPassed)).length).toBeGreaterThan(20);
    expect(plan.jobs.filter((j) => j.endorse).length).toBeGreaterThan(300);
  });
});
