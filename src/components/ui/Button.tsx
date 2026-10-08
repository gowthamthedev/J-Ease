import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "accent";
type Size = "sm" | "md" | "lg";

const variantClass: Record<Variant, string> = {
  primary: "bg-loom-600 text-white hover:bg-loom-700 shadow-[0_1px_0_0_var(--color-loom-800)]",
  accent: "bg-turmeric-500 text-ink hover:bg-turmeric-400",
  secondary: "bg-white text-ink border border-line hover:border-loom-200 hover:bg-loom-50",
  ghost: "text-loom-600 hover:bg-loom-50",
  danger: "bg-white text-chili-500 border border-chili-500/30 hover:bg-chili-50",
};

const sizeClass: Record<Size, string> = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-[var(--radius-field)] font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap",
    variantClass[variant],
    sizeClass[size],
    extra,
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}

type LinkButtonProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function LinkButton({ variant, size, className, ...rest }: LinkButtonProps) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}
