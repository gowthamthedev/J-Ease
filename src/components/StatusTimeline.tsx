import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

const STEPS = ["Requested", "Matched", "Accepted", "Completed", "Rated"] as const;

/**
 * @param reached index of the last finished step (0 = requested).
 * @param active  index of a step currently in progress, if any.
 */
export function StatusTimeline({ reached, active }: { reached: number; active?: number }) {
  return (
    <ol className="flex items-start">
      {STEPS.map((label, i) => {
        const done = i <= reached;
        const current = i === active;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center gap-1.5 text-center">
            {i > 0 && (
              <span
                aria-hidden
                className={cn("absolute right-1/2 top-3.5 h-0.5 w-full -translate-y-1/2", i <= reached ? "bg-leaf-500" : "bg-line")}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 items-center justify-center rounded-full border-2 text-xs font-bold",
                done
                  ? "border-leaf-500 bg-leaf-500 text-white"
                  : current
                    ? "border-loom-600 bg-surface text-loom-600"
                    : "border-line bg-surface text-muted",
              )}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cn("text-xs font-medium", done ? "text-ink" : current ? "text-loom-600" : "text-muted")}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
