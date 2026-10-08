"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { getThemePref, setThemePref, subscribeTheme, type ThemePref } from "@/lib/theme";

const OPTIONS: { value: ThemePref; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "Auto", Icon: Monitor },
];

/** Keeps the page in sync with the OS theme while "Auto" is selected. Renders nothing. */
export function ThemeSync() {
  useEffect(() => subscribeTheme(() => {}), []);
  return null;
}

/** Light / Dark / Auto segmented control with a sliding highlight. */
export function ThemeToggle() {
  const pref = useSyncExternalStore(subscribeTheme, getThemePref, () => "system" as ThemePref);
  const index = OPTIONS.findIndex((o) => o.value === pref);

  return (
    <div role="radiogroup" aria-label="Theme" className="relative grid grid-cols-3 rounded-full border border-line bg-paper p-0.5 text-xs font-medium">
      <span
        aria-hidden
        className="absolute inset-y-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-full bg-surface shadow-sm ring-1 ring-line transition-transform duration-300 ease-[var(--ease-out-soft)]"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={pref === value}
          onClick={() => setThemePref(value)}
          className={cn(
            "relative z-10 flex items-center justify-center gap-1 rounded-full px-2.5 py-1.5 transition-colors",
            pref === value ? "text-ink" : "text-muted hover:text-ink",
          )}
        >
          <Icon className="size-3.5" aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}
