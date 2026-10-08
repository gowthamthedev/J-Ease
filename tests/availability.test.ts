import { describe, expect, it } from "vitest";
import {
  blocksToSlots,
  formatTime,
  mergeSlots,
  overlapMinutes,
  parseTime,
  slotsToBlocks,
  weeklyMinutes,
  type Slot,
} from "@/lib/availability";

const saturdayMorning: Slot = { dayOfWeek: 6, startMin: 420, endMin: 720 };

describe("overlapMinutes", () => {
  it("counts a request fully inside a slot", () => {
    expect(overlapMinutes([saturdayMorning], 6, 600, 660)).toBe(60);
  });

  it("counts partial overlap at the end of a slot", () => {
    expect(overlapMinutes([saturdayMorning], 6, 690, 750)).toBe(30);
  });

  it("returns zero on a different day", () => {
    expect(overlapMinutes([saturdayMorning], 0, 600, 660)).toBe(0);
  });

  it("returns zero when the window only touches the slot edge", () => {
    expect(overlapMinutes([saturdayMorning], 6, 720, 780)).toBe(0);
  });

  it("does not double count overlapping slots", () => {
    const slots: Slot[] = [saturdayMorning, { dayOfWeek: 6, startMin: 600, endMin: 780 }];
    expect(overlapMinutes(slots, 6, 660, 780)).toBe(120);
  });
});

describe("slot helpers", () => {
  it("merges touching slots on the same day only", () => {
    const merged = mergeSlots([
      { dayOfWeek: 1, startMin: 720, endMin: 1020 },
      { dayOfWeek: 1, startMin: 420, endMin: 720 },
      { dayOfWeek: 2, startMin: 420, endMin: 720 },
    ]);
    expect(merged).toEqual([
      { dayOfWeek: 1, startMin: 420, endMin: 1020 },
      { dayOfWeek: 2, startMin: 420, endMin: 720 },
    ]);
  });

  it("round-trips grid blocks", () => {
    const keys = ["6:morning", "6:afternoon", "3:evening"];
    const slots = blocksToSlots(keys);
    expect(slots).toHaveLength(2);
    expect(slotsToBlocks(slots).sort()).toEqual([...keys].sort());
    expect(weeklyMinutes(slots)).toBe(600 + 240);
  });

  it("ignores malformed grid keys", () => {
    expect(blocksToSlots(["9:morning", "1:night", "x:evening"])).toEqual([]);
  });

  it("formats and parses times", () => {
    expect(formatTime(600)).toBe("10 am");
    expect(formatTime(750)).toBe("12:30 pm");
    expect(formatTime(0)).toBe("12 am");
    expect(parseTime("18:45")).toBe(1125);
    expect(parseTime("25:00")).toBeNull();
  });
});
