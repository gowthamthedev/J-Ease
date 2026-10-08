import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/lib/constants";
import { resolveSkills, type SkillDoc } from "@/lib/search";
import { QUIZZES } from "../prisma/data/quizzes";
import { SKILLS } from "../prisma/data/skills";

describe("skills catalog", () => {
  it("has unique slugs and names", () => {
    expect(new Set(SKILLS.map((s) => s.slug)).size).toBe(SKILLS.length);
    expect(new Set(SKILLS.map((s) => s.name.toLowerCase())).size).toBe(SKILLS.length);
  });

  it("covers every category with several skills", () => {
    for (const c of CATEGORIES) {
      expect(SKILLS.filter((s) => s.category === c).length, c).toBeGreaterThanOrEqual(4);
    }
    expect(SKILLS.length).toBeGreaterThanOrEqual(150);
  });

  it("keeps the original demo skills and every quiz bank attached to a real skill", () => {
    for (const slug of ["guitar", "python", "tailoring", "resume-review", "interview-prep", "electrical"]) {
      expect(SKILLS.some((s) => s.slug === slug), slug).toBe(true);
    }
    for (const slug of Object.keys(QUIZZES)) expect(SKILLS.some((s) => s.slug === slug), slug).toBe(true);
  });

  it("still resolves everyday searches to the right skill", () => {
    const docs: SkillDoc[] = SKILLS.map((s) => ({ id: s.slug, name: s.name, category: s.category, synonyms: s.synonyms }));
    const top = (q: string) => resolveSkills(q, docs)[0]?.skill.id;
    expect(top("gitar")).toBe("guitar");
    expect(top("fan repair")).toBe("electrical");
    expect(top("bike service")).toBe("bike-repair");
    expect(top("gst returns")).toBe("gst-filing");
    expect(top("dog walking")).toBe("pet-sitting");
    expect(top("bridal makeup")).toBe("bridal-makeup");
  });
});
