import { describe, expect, it } from "vitest";
import { parseSearchParams, resolveSkills, suggestSkills, type SkillDoc } from "@/lib/search";
import { SKILLS } from "../prisma/data/skills";

const docs: SkillDoc[] = SKILLS.map((s) => ({ id: s.slug, name: s.name, category: s.category, synonyms: s.synonyms }));
const top = (q: string) => resolveSkills(q, docs)[0]?.skill.id;

describe("resolveSkills", () => {
  it("handles exact names and typos", () => {
    expect(top("guitar")).toBe("guitar");
    expect(top("gitar")).toBe("guitar");
    expect(top("phyiscs")).toBe("physics");
  });

  it("matches everyday phrases through synonyms", () => {
    expect(top("fan repair")).toBe("electrical");
    expect(top("maths tuition")).toBe("mathematics");
    expect(top("blouse stitching")).toBe("tailoring");
    expect(top("resume review")).toBe("resume-review");
    expect(top("guitar lessons")).toBe("guitar");
  });

  it("returns nothing for empty or nonsense queries", () => {
    expect(resolveSkills("", docs)).toEqual([]);
    expect(resolveSkills("zzqx", docs)).toEqual([]);
  });
});

describe("suggestSkills", () => {
  it("lists catalog matches as the person types", () => {
    expect(suggestSkills("", docs)).toEqual([]);
    expect(suggestSkills("g", docs).map((s) => s.id)).toContain("guitar");
    expect(suggestSkills("fan", docs)[0]?.id).toBe("electrical");
    expect(suggestSkills("resume", docs)[0]?.id).toBe("resume-review");
  });
});

describe("parseSearchParams", () => {
  it("applies defaults and clamps bad values", () => {
    const f = parseSearchParams({ km: "500", day: "9", sort: "weird", cat: "Nope", mode: "X" });
    expect(f.km).toBe(100);
    expect(f.day).toBeNull();
    expect(f.sort).toBe("best");
    expect(f.cat).toBe("");
    expect(f.mode).toBe("IN_PERSON");
  });

  it("reads valid filters", () => {
    const f = parseSearchParams({ q: " gitar ", verified: "1", day: "6", minRating: "4", maxRate: "300", mode: "ONLINE" });
    expect(f).toMatchObject({ q: "gitar", verified: true, day: 6, minRating: 4, maxRate: 300, mode: "ONLINE" });
  });
});
