import { PART_COLORS } from "@/components/ScoreMeter";
import { cn } from "@/lib/cn";
import { COMPONENT_KEYS, COMPONENT_LABELS, type Components } from "@/lib/matching";

/** Table explaining how each component contributed to the final score. */
export function ScoreBreakdown({
  components,
  weights,
  boost,
  score,
}: {
  components: Components;
  weights: Components;
  boost: number;
  score: number;
}) {
  return (
    <div className="text-sm">
      <table className="w-full">
        <thead>
          <tr className="text-left text-xs text-muted">
            <th className="pb-2 font-medium">Factor</th>
            <th className="pb-2 font-medium">How well it fits</th>
            <th className="pb-2 text-right font-medium">Weight</th>
            <th className="pb-2 text-right font-medium">Points</th>
          </tr>
        </thead>
        <tbody>
          {COMPONENT_KEYS.map((k) => (
            <tr key={k} className="border-t border-line">
              <td className="py-1.5 pr-3">{COMPONENT_LABELS[k]}</td>
              <td className="py-1.5 pr-3">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-28 overflow-hidden rounded-full bg-paper">
                    <div className={cn("weave h-full", PART_COLORS[k])} style={{ width: `${components[k] * 100}%` }} />
                  </div>
                  <span className="w-9 tabular-nums text-muted">{Math.round(components[k] * 100)}%</span>
                </div>
              </td>
              <td className="py-1.5 text-right tabular-nums text-muted">{Math.round(weights[k] * 100)}%</td>
              <td className="py-1.5 text-right font-medium tabular-nums">{(weights[k] * components[k] * 100).toFixed(1)}</td>
            </tr>
          ))}
          {boost > 0 && (
            <tr className="border-t border-line">
              <td className="py-1.5" colSpan={3}>
                Newcomer boost (fewer than 3 reviews)
              </td>
              <td className="py-1.5 text-right font-medium tabular-nums">+{(boost * 100).toFixed(1)}</td>
            </tr>
          )}
          <tr className="border-t-2 border-ink/10">
            <td className="pt-2 font-semibold" colSpan={3}>
              Match score
            </td>
            <td className="pt-2 text-right font-display text-lg font-bold text-loom-700">{score}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
