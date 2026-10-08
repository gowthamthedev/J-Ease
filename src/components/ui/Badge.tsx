import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "loom" | "leaf" | "turmeric" | "chili";

const toneClass: Record<BadgeTone, string> = {
  neutral: "bg-surface text-muted border-line",
  loom: "bg-loom-50 text-loom-700 border-loom-100",
  leaf: "bg-leaf-50 text-leaf-700 border-leaf-100",
  turmeric: "bg-turmeric-50 text-turmeric-700 border-turmeric-100",
  chili: "bg-chili-50 text-chili-500 border-chili-500/20",
};

export function Badge({
  tone = "neutral",
  icon,
  className,
  children,
}: {
  tone?: BadgeTone;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        toneClass[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
