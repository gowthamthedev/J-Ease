"use client";

import { addDays, format, isSameDay, parseISO, startOfDay } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";

const PERIODS = [
  { id: "morning", label: "Morning", times: ["07:00", "08:00", "09:00", "10:00", "11:00"] },
  { id: "afternoon", label: "Afternoon", times: ["12:00", "13:00", "14:00", "15:00", "16:00"] },
  { id: "evening", label: "Evening", times: ["17:00", "18:00", "19:00", "20:00", "21:00"] },
] as const;

type PeriodId = (typeof PERIODS)[number]["id"];

const DURATION_OPTIONS = [
  { value: 30, label: "30 min" },
  { value: 60, label: "1 hr" },
  { value: 90, label: "1½ hr" },
  { value: 120, label: "2 hr" },
  { value: 180, label: "3 hr" },
] as const;

function labelDay(d: Date, today: Date) {
  if (isSameDay(d, today)) return "Today";
  if (isSameDay(d, addDays(today, 1))) return "Tomorrow";
  return format(d, "EEE");
}

function formatTimeLabel(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return format(d, "h:mm a");
}

function periodFor(time: string): PeriodId {
  const hour = Number(time.slice(0, 2));
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

export function WhenPicker({
  minDate,
  date,
  start,
  durationMin,
  askDuration = true,
  onDateChange,
  onStartChange,
  onDurationChange,
}: {
  minDate: string;
  date: string;
  start: string;
  durationMin: number;
  /** False for repairs/labour where length is unpredictable. */
  askDuration?: boolean;
  onDateChange: (value: string) => void;
  onStartChange: (value: string) => void;
  onDurationChange: (value: number) => void;
}) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const min = useMemo(() => startOfDay(parseISO(minDate)), [minDate]);
  const [weekOffset, setWeekOffset] = useState(0);
  const [period, setPeriod] = useState<PeriodId>(() => periodFor(start || "10:00"));

  const days = useMemo(() => {
    const base = addDays(today, weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => addDays(base, i)).filter((d) => d >= min);
  }, [today, weekOffset, min]);

  const selected = date ? parseISO(date) : null;
  const flexible = date === "";
  const hasDate = Boolean(date);
  const hasTime = hasDate && Boolean(start);
  // Any day → skip time and unlock duration. Specific day → date → time → duration.
  const canPickDuration = askDuration && (flexible || hasTime);
  const activePeriod = PERIODS.find((p) => p.id === period) ?? PERIODS[0];

  function pickDate(value: string) {
    onDateChange(value);
    if (!value) {
      onStartChange("");
      return;
    }
    // Choosing a new day clears time so they confirm the slot.
    onStartChange("");
  }

  function pickTime(t: string) {
    onStartChange(t);
    setPeriod(periodFor(t));
  }

  return (
    <div className="flex flex-col gap-5">
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="start" value={hasDate ? start : ""} />
      <input type="hidden" name="durationMin" value={durationMin} />

      {/* Step 1 — Date */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-medium">
            <span className="mr-2 inline-flex size-5 items-center justify-center rounded-full bg-loom-50 text-[11px] font-bold text-loom-700">
              1
            </span>
            Preferred date
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous week"
              disabled={weekOffset <= 0}
              onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
              className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next week"
              disabled={weekOffset >= 3}
              onClick={() => setWeekOffset((w) => Math.min(3, w + 1))}
              className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink disabled:opacity-30"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => pickDate("")}
            className={cn(
              "flex h-[4.1rem] w-[4.1rem] shrink-0 flex-col items-center justify-center rounded-[var(--radius-field)] border text-center transition-colors",
              flexible
                ? "border-loom-600 bg-loom-50 text-loom-700"
                : "border-line bg-surface text-muted hover:border-loom-200 hover:text-ink",
            )}
          >
            <span className="text-xs font-medium">Any day</span>
            <span className="mt-0.5 text-[10px] opacity-80">Flexible</span>
          </button>

          {days.map((d) => {
            const value = format(d, "yyyy-MM-dd");
            const active = selected ? isSameDay(d, selected) : false;
            return (
              <button
                key={value}
                type="button"
                onClick={() => pickDate(value)}
                className={cn(
                  "flex h-[4.1rem] w-[4.1rem] shrink-0 flex-col items-center justify-center rounded-[var(--radius-field)] border text-center transition-colors",
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-surface text-ink hover:border-loom-200",
                )}
              >
                <span className={cn("text-[11px] font-medium", active ? "text-white/85" : "text-muted")}>
                  {labelDay(d, today)}
                </span>
                <span className="font-display text-lg font-bold leading-none">{format(d, "d")}</span>
                <span className={cn("text-[10px]", active ? "text-white/80" : "text-muted")}>{format(d, "MMM")}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2 — Time (only for a specific date) */}
      {hasDate && (
        <div className="animate-pop-in">
          <p className="mb-2 text-sm font-medium">
            <span className="mr-2 inline-flex size-5 items-center justify-center rounded-full bg-loom-50 text-[11px] font-bold text-loom-700">
              2
            </span>
            Start time
          </p>

          <div className="mb-2 grid grid-cols-3 gap-1 rounded-[var(--radius-field)] bg-paper p-1">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={cn(
                  "rounded-[calc(var(--radius-field)-2px)] px-2 py-1.5 text-xs font-semibold transition-colors",
                  period === p.id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {activePeriod.times.map((t) => {
              const active = start === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => pickTime(t)}
                  className={cn(
                    "h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors",
                    active
                      ? "bg-brand text-white"
                      : "bg-surface text-muted ring-1 ring-inset ring-line hover:text-ink hover:ring-loom-200",
                  )}
                >
                  {formatTimeLabel(t)}
                </button>
              );
            })}
          </div>
          {!hasTime && askDuration && (
            <p className="mt-2 text-xs text-muted">Pick a start time to choose how long.</p>
          )}
          {!hasTime && !askDuration && (
            <p className="mt-2 text-xs text-muted">Optional. Helps helpers know when to arrive.</p>
          )}
        </div>
      )}

      {/* Step 3 — Duration (lessons / coaching only) */}
      {askDuration && (
        <div className={cn(!canPickDuration && "pointer-events-none opacity-40")}>
          <p className="mb-2 text-sm font-medium">
            <span
              className={cn(
                "mr-2 inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold",
                canPickDuration ? "bg-loom-50 text-loom-700" : "bg-paper text-muted",
              )}
            >
              {flexible ? "2" : "3"}
            </span>
            How long?
            {!canPickDuration && <span className="ml-1 font-normal text-muted">(pick a time first)</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            {DURATION_OPTIONS.map((d) => (
              <button
                key={d.value}
                type="button"
                disabled={!canPickDuration}
                onClick={() => onDurationChange(d.value)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  durationMin === d.value && canPickDuration
                    ? "bg-brand text-white"
                    : "bg-paper text-muted ring-1 ring-inset ring-line hover:text-ink hover:ring-loom-200 disabled:hover:text-muted disabled:hover:ring-line",
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
