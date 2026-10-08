import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Panel({ className, ...rest }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-[var(--radius-panel)] border border-line bg-white p-5", className)}
      {...rest}
    />
  );
}

export function PanelTitle({ className, ...rest }: ComponentProps<"h2">) {
  return <h2 className={cn("text-lg font-semibold text-ink", className)} {...rest} />;
}
