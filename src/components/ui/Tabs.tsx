import Link from "next/link";
import { cn } from "@/lib/cn";

export function Tabs({ tabs, active }: { tabs: { key: string; label: string; href: string; count?: number }[]; active: string }) {
  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-line" aria-label="Sections">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? "page" : undefined}
          className={cn(
            "relative -mb-px flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
            t.key === active ? "text-loom-700" : "text-muted hover:text-ink",
          )}
        >
          {t.label}
          {/* Active tab underline grows in from the centre. */}
          <span
            aria-hidden
            className={cn(
              "absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-loom-600 transition-transform duration-300 ease-[var(--ease-out-soft)]",
              t.key === active ? "scale-x-100 animate-tab-in" : "scale-x-0",
            )}
          />
          {t.count !== undefined && t.count > 0 && (
            <span className="animate-badge-pop rounded-full bg-brand px-1.5 text-xs text-white">{t.count}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
