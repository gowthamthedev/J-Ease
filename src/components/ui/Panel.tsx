import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Panel({ className, ...rest }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-[var(--radius-panel)] border border-line bg-surface p-5 shadow-[0_1px_2px_rgb(16_20_50/0.04),0_8px_24px_-18px_rgb(16_20_50/0.18)] dark:shadow-none", className)}
      {...rest}
    />
  );
}

export function PanelTitle({ className, ...rest }: ComponentProps<"h2">) {
  return <h2 className={cn("text-lg font-semibold text-ink", className)} {...rest} />;
}
