import { cn } from "@/lib/cn";
import type { Reason } from "@/lib/matching";

const toneClass = {
  good: "bg-leaf-50 text-leaf-700",
  neutral: "bg-paper text-muted",
  warn: "bg-turmeric-50 text-turmeric-700",
};

export function ReasonChips({ reasons, className }: { reasons: Reason[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {reasons.map((r) => (
        <li key={`${r.key}-${r.text}`} className={cn("rounded-md px-2 py-0.5 text-xs font-medium", toneClass[r.tone])}>
          {r.text}
        </li>
      ))}
    </ul>
  );
}
