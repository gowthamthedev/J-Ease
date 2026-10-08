"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Counts up to `value` the first time it scrolls into view. The real number is
 * rendered on the server, so it's correct without JavaScript and for screen readers.
 */
export function CountUp({ value, locale = "en-IN", durationMs = 1200 }: { value: number; locale?: string; durationMs?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || value < 10) return;
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - t, 4);
          setShown(t >= 1 ? null : Math.round(value * eased));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, durationMs]);

  return (
    <span ref={ref} className="tabular-nums">
      {/* Screen readers get the final number once; the counting digits are visual only. */}
      <span className="sr-only">{value.toLocaleString(locale)}</span>
      <span aria-hidden>{(shown ?? value).toLocaleString(locale)}</span>
    </span>
  );
}

/**
 * Fades and lifts its children in when they first scroll into view. With `stagger`,
 * direct children cascade one after another.
 */
export function Reveal({ children, className, stagger = false, as: Tag = "div" }: { children: ReactNode; className?: string; stagger?: boolean; as?: "div" | "section" | "ul" | "ol" }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion()) {
      el.dataset.reveal = "shown";
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      data-reveal={visible ? "shown" : "hidden"}
      className={cn(stagger ? "reveal-stagger" : "reveal", className)}
      style={{} as CSSProperties}
    >
      {children}
    </Tag>
  );
}
