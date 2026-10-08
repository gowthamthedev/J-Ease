import type { CSSProperties } from "react";

/**
 * The animated page background: a handful of fine blue and turmeric threads drifting
 * across the page like warp and weft on a loom. Pure SVG + CSS (transforms and dash
 * offsets only), hidden for people who prefer reduced motion.
 */
const THREADS: { d: string; tone: "loom" | "turmeric"; w: number; o: number; dur: number; sway: number; delay: number }[] = [
  { d: "M-50 140 C 260 60, 520 260, 820 150 S 1320 40, 1650 170", tone: "loom", w: 1.4, o: 0.45, dur: 46, sway: 26, delay: 0 },
  { d: "M-50 330 C 300 420, 560 220, 900 320 S 1380 460, 1650 300", tone: "turmeric", w: 1.6, o: 0.5, dur: 52, sway: 30, delay: -12 },
  { d: "M-50 560 C 240 470, 640 680, 980 560 S 1400 440, 1650 590", tone: "loom", w: 1.1, o: 0.35, dur: 60, sway: 22, delay: -30 },
  { d: "M-50 780 C 360 860, 700 650, 1040 760 S 1460 880, 1650 740", tone: "turmeric", w: 1.2, o: 0.35, dur: 64, sway: 28, delay: -20 },
  { d: "M260 -40 C 180 260, 420 520, 300 980", tone: "loom", w: 1, o: 0.25, dur: 70, sway: 34, delay: -8 },
  { d: "M1240 -40 C 1340 300, 1120 560, 1260 980", tone: "loom", w: 1, o: 0.25, dur: 74, sway: 32, delay: -40 },
];

export function WovenBackground() {
  return (
    <div className="threads" aria-hidden>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        {THREADS.map((t, i) => (
          <path
            key={i}
            d={t.d}
            className={`thread thread--${t.tone}`}
            strokeWidth={t.w}
            style={{ "--o": t.o, "--dur": `${t.dur}s`, "--sway": `${t.sway}s`, "--delay": `${t.delay}s` } as CSSProperties}
          />
        ))}
      </svg>
    </div>
  );
}
