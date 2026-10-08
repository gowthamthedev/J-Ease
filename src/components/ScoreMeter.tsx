import { cn } from "@/lib/cn";

export type MeterPart = {
  key: string;
  label: string;
  value: number;
  weight: number;
};

export const PART_COLORS: Record<string, string> = {
  skill: "bg-brand",
  proximity: "bg-loom-400",
  availability: "bg-leaf-500",
  reputation: "bg-turmeric-500",
  verification: "bg-turmeric-400",
  price: "bg-loom-200",
  boost: "bg-leaf-100",
};

/**
 * A woven bar: each component contributes a strand whose length is
 * weight × value, so the filled length equals the final match score.
 */
export function ScoreMeter({ parts, score, className }: { parts: MeterPart[]; score: number; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className="flex h-2.5 flex-1 overflow-hidden rounded-full bg-paper ring-1 ring-line"
        role="img"
        aria-label={`Match score ${score} out of 100`}
      >
        <div className="meter-grow flex h-full w-full">
          {parts.map((p) => (
            <span
              key={p.key}
              title={`${p.label}: ${Math.round(p.value * 100)}%`}
              className={cn("weave h-full", PART_COLORS[p.key] ?? "bg-loom-200")}
              style={{ width: `${Math.max(0, p.weight * p.value * 100)}%` }}
            />
          ))}
        </div>
      </div>
      <span className="w-9 text-right font-display text-lg font-bold tabular-nums text-loom-700">{score}</span>
    </div>
  );
}
