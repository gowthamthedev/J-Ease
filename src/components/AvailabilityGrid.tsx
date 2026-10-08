"use client";

import { BLOCKS, DAY_NAMES, formatRange } from "@/lib/availability";
import { cn } from "@/lib/cn";

// Monday-first order reads more naturally for a weekly timetable.
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function AvailabilityGrid({
  value,
  onChange,
  readOnly = false,
}: {
  value: string[];
  onChange?: (next: string[]) => void;
  readOnly?: boolean;
}) {
  const selected = new Set(value);

  function toggle(key: string) {
    if (readOnly || !onChange) return;
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange([...next]);
  }

  return (
    <div className="overflow-x-auto">
      <table
        className={cn("w-full border-separate border-spacing-1 text-sm", readOnly ? "min-w-[300px]" : "min-w-[520px]")}
      >
        <thead>
          <tr>
            <th className={readOnly ? "w-20" : "w-28"} />
            {DAY_ORDER.map((d) => (
              <th key={d} scope="col" className="pb-1 text-center font-medium text-muted">
                {DAY_NAMES[d]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BLOCKS.map((b) => (
            <tr key={b.key}>
              <th scope="row" className="pr-2 text-left font-normal">
                <span className="block font-medium text-ink">{b.label}</span>
                {!readOnly && <span className="text-xs text-muted">{formatRange(b.startMin, b.endMin)}</span>}
              </th>
              {DAY_ORDER.map((d) => {
                const key = `${d}:${b.key}`;
                const on = selected.has(key);
                return (
                  <td key={key} className="p-0">
                    {readOnly ? (
                      <span
                        className={cn("block h-7 rounded", on ? "bg-leaf-500" : "bg-paper")}
                        title={`${DAY_NAMES[d]} ${b.label.toLowerCase()}: ${on ? "free" : "busy"}`}
                      />
                    ) : (
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={`${DAY_NAMES[d]} ${b.label.toLowerCase()}`}
                        onClick={() => toggle(key)}
                        className={cn(
                          "block h-10 w-full rounded-md border transition-colors",
                          on
                            ? "border-leaf-500 bg-leaf-500 text-white"
                            : "border-line bg-surface hover:border-leaf-500 hover:bg-leaf-50",
                        )}
                      />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
