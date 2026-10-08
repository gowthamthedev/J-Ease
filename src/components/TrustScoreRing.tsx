import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** Circular gauge for the 0–100 trust score. */
export function TrustScoreRing({ score, size = 72, className }: { score: number; size?: number; className?: string }) {
  const value = Math.max(0, Math.min(100, Math.round(score)));
  const r = 42;
  const circumference = 2 * Math.PI * r;
  const tone = value >= 75 ? "stroke-leaf-500" : value >= 50 ? "stroke-turmeric-500" : "stroke-loom-400";

  return (
    <div className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90" role="img" aria-label={`Trust score ${value} out of 100`}>
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" className="stroke-paper" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
          className={cn("ring-draw", tone)}
          style={{ "--full": circumference } as CSSProperties}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display font-bold text-ink" style={{ fontSize: size * 0.3 }}>
          {value}
        </span>
        <span className="text-[10px] text-muted">trust</span>
      </span>
    </div>
  );
}
