export type Slot = { dayOfWeek: number; startMin: number; endMin: number };

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export const DAY_FULL_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** Coarse time-of-day blocks used by the availability grid. */
export const BLOCKS = [
  { key: "morning", label: "Morning", startMin: 7 * 60, endMin: 12 * 60 },
  { key: "afternoon", label: "Afternoon", startMin: 12 * 60, endMin: 17 * 60 },
  { key: "evening", label: "Evening", startMin: 17 * 60, endMin: 21 * 60 },
] as const;
export type BlockKey = (typeof BLOCKS)[number]["key"];

/** Minutes of `slots` that fall inside [start, end) on the given weekday. */
export function overlapMinutes(slots: Slot[], dayOfWeek: number, start: number, end: number): number {
  const merged = mergeSlots(slots.filter((s) => s.dayOfWeek === dayOfWeek));
  let total = 0;
  for (const s of merged) {
    total += Math.max(0, Math.min(end, s.endMin) - Math.max(start, s.startMin));
  }
  return total;
}

export function weeklyMinutes(slots: Slot[]): number {
  return mergeSlots(slots).reduce((sum, s) => sum + (s.endMin - s.startMin), 0);
}

/** Sorts slots and joins ones that touch or overlap on the same day. */
export function mergeSlots(slots: Slot[]): Slot[] {
  const sorted = [...slots].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startMin - b.startMin);
  const out: Slot[] = [];
  for (const s of sorted) {
    const last = out[out.length - 1];
    if (last && last.dayOfWeek === s.dayOfWeek && s.startMin <= last.endMin) {
      last.endMin = Math.max(last.endMin, s.endMin);
    } else {
      out.push({ ...s });
    }
  }
  return out;
}

/** Converts grid selections like "6:morning" into merged slots. */
export function blocksToSlots(keys: string[]): Slot[] {
  const slots: Slot[] = [];
  for (const key of keys) {
    const [day, blockKey] = key.split(":");
    const block = BLOCKS.find((b) => b.key === blockKey);
    const dayOfWeek = Number(day);
    if (!block || !Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) continue;
    slots.push({ dayOfWeek, startMin: block.startMin, endMin: block.endMin });
  }
  return mergeSlots(slots);
}

/** Grid keys for every block that is at least half covered by the slots. */
export function slotsToBlocks(slots: Slot[]): string[] {
  const keys: string[] = [];
  for (let day = 0; day < 7; day++) {
    for (const b of BLOCKS) {
      if (overlapMinutes(slots, day, b.startMin, b.endMin) * 2 >= b.endMin - b.startMin) {
        keys.push(`${day}:${b.key}`);
      }
    }
  }
  return keys;
}

export function formatTime(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatRange(start: number, end: number): string {
  return `${formatTime(start)}–${formatTime(end)}`;
}

export function parseTime(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}
