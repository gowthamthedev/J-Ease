import type { BadgeTone } from "@/components/ui/Badge";

export type VerificationTier = {
  key: "full" | "quiz" | "endorsed" | "endorsed-once" | "self";
  label: string;
  tone: BadgeTone;
  /** Contribution to the match score's verification component (0..1). */
  value: number;
};

/** Combines quiz results and client endorsements into one trust tier. */
export function verificationTier(quizPassed: boolean, endorsements: number): VerificationTier {
  if (quizPassed && endorsements >= 2) return { key: "full", label: "Fully verified", tone: "turmeric", value: 1 };
  if (quizPassed) return { key: "quiz", label: "Quiz-verified", tone: "leaf", value: 0.8 };
  if (endorsements >= 2) return { key: "endorsed", label: `Endorsed by ${endorsements}`, tone: "loom", value: 0.6 };
  if (endorsements === 1) return { key: "endorsed-once", label: "Endorsed by 1", tone: "loom", value: 0.3 };
  return { key: "self", label: "Self-declared", tone: "neutral", value: 0 };
}
