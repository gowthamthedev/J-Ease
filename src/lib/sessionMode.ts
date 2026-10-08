import type { Category } from "@/lib/constants";
import type { RequestModePick } from "@/lib/requestRewriteTypes";

/** Categories that almost always need someone on site. */
const MUST_VISIT_CATEGORIES = new Set<string>([
  "Home",
  "Vehicles",
  "Cleaning & Moving",
  "Farming & Garden",
  "Beauty & Grooming",
  "Pets & Animals",
]);

/** Skill name/slug fragments that force in-person even in mixed categories. */
const MUST_VISIT_SKILL = /(repair|plumb|electric|wiring|ac service|paint|mason|weld|cctv|solar|car|bike|clean|moving|tailor|stitch|mehendi|salon|hair|spa|physiotherap|nurse|gardening|pet\b|dog walk|catering|decorat)/i;

/** Categories that work fine online by default. */
const OFTEN_ONLINE = new Set<string>([
  "Academics",
  "Languages",
  "Career",
  "Software & Data",
  "Writing & Translation",
  "Business & Finance",
  "Legal & Paperwork",
]);

/** Timed sessions (lessons, coaching) where "how long" is useful. */
const TIMED_SESSION_CATEGORIES = new Set<string>([
  "Academics",
  "Music",
  "Languages",
  "Career",
  "Software & Data",
  "Creative",
  "Sports & Fitness",
  "Dance",
  "Writing & Translation",
  "Business & Finance",
  "Legal & Paperwork",
  "Kids & Family",
]);

/** Open-ended labour / visit jobs where duration is guesswork. */
const OPEN_ENDED_CATEGORIES = new Set<string>([
  "Home",
  "Vehicles",
  "Cleaning & Moving",
  "Farming & Garden",
  "Beauty & Grooming",
  "Pets & Animals",
]);

const OPEN_ENDED_SKILL =
  /(repair|plumb|electric|wiring|ac service|paint|mason|weld|cctv|solar|car|bike|clean|moving|install|service|fix|fix|appliance)/i;

const TIMED_SESSION_SKILL =
  /(lesson|tuition|tutor|class|coach|training|course|interview|resume|review|guitar|piano|vocal|yoga|fitness|math|english|coding|programming)/i;

export type ModeHint = {
  mode: RequestModePick;
  confidence: number;
  reason: string;
  locked: boolean;
};

/**
 * Deterministic session-type hint from skill + category (no AI).
 * Used when a skill is picked, and as a safety net after Gemini.
 */
export function inferSessionMode(skillName?: string, category?: string): ModeHint | null {
  const name = skillName?.trim() ?? "";
  const cat = category?.trim() ?? "";
  if (!name && !cat) return null;

  if ((cat && MUST_VISIT_CATEGORIES.has(cat)) || (name && MUST_VISIT_SKILL.test(name))) {
    return {
      mode: "IN_PERSON",
      confidence: 98,
      reason: `${name || cat} needs someone on site, so this stays In person.`,
      locked: true,
    };
  }

  if (cat && OFTEN_ONLINE.has(cat as Category)) {
    return {
      mode: "ONLINE",
      confidence: 72,
      reason: `${cat} is often done online. You can still switch to In person.`,
      locked: false,
    };
  }

  return null;
}

/**
 * Whether the form should ask "How long?".
 * Lessons/coaching → yes. Repairs, cleaning, vehicle work → no (time varies).
 */
export function skillAsksDuration(skillName?: string, category?: string): boolean {
  const name = skillName?.trim() ?? "";
  const cat = category?.trim() ?? "";
  if (!name && !cat) return true;

  if ((cat && OPEN_ENDED_CATEGORIES.has(cat)) || (name && OPEN_ENDED_SKILL.test(name))) {
    return false;
  }
  if ((cat && TIMED_SESSION_CATEGORIES.has(cat)) || (name && TIMED_SESSION_SKILL.test(name))) {
    return true;
  }
  // Unknown skill: only ask when a date/time session is likely (not locked visit jobs).
  return !MUST_VISIT_CATEGORIES.has(cat);
}

/** Prefer the stronger / safer of heuristic vs AI. */
export function mergeSessionMode(
  heuristic: ModeHint | null,
  ai: { mode: RequestModePick; confidence: number; reason: string } | null,
): ModeHint | null {
  if (heuristic?.locked) return heuristic;

  const aiUsable = ai && ai.confidence >= 70 ? ai : null;
  if (!aiUsable && !heuristic) return null;

  if (aiUsable && heuristic) {
    // Never let AI flip a soft online hint into online if AI says in-person strongly.
    if (aiUsable.mode === "IN_PERSON" && aiUsable.confidence >= heuristic.confidence) {
      return {
        mode: "IN_PERSON",
        confidence: aiUsable.confidence,
        reason: aiUsable.reason,
        locked: aiUsable.confidence >= 90,
      };
    }
    if (heuristic.mode === "IN_PERSON" && heuristic.confidence >= 85) return heuristic;
    if (aiUsable.confidence >= heuristic.confidence) {
      return {
        mode: aiUsable.mode,
        confidence: aiUsable.confidence,
        reason: aiUsable.reason,
        locked: aiUsable.mode === "IN_PERSON" && aiUsable.confidence >= 90,
      };
    }
    return heuristic;
  }

  if (aiUsable) {
    return {
      mode: aiUsable.mode,
      confidence: aiUsable.confidence,
      reason: aiUsable.reason,
      locked: aiUsable.mode === "IN_PERSON" && aiUsable.confidence >= 90,
    };
  }

  return heuristic;
}
