import type { CSSProperties } from "react";

type Thread = {
  d: string;
  tone: "loom" | "turmeric";
  w: number;
  o: number;
  dur: number;
  delay: number;
};

/**
 * Soft loom: a few warp (horizontal) and weft (vertical) threads that drift and
 * flow behind the page. SVG + CSS only; root layout mounts it once so login,
 * signup and every other route share the same field.
 */
const WARP: Thread[] = [
  { d: "M-80 120 C 220 40, 480 200, 780 110 S 1180 20, 1680 130", tone: "loom", w: 1.25, o: 0.38, dur: 42, delay: 0 },
  { d: "M-80 310 C 260 390, 540 230, 860 300 S 1280 400, 1680 280", tone: "turmeric", w: 1.35, o: 0.32, dur: 48, delay: -14 },
  { d: "M-80 520 C 300 450, 620 600, 940 510 S 1320 430, 1680 540", tone: "loom", w: 1.1, o: 0.28, dur: 54, delay: -28 },
  { d: "M-80 740 C 280 820, 640 660, 980 730 S 1360 820, 1680 710", tone: "turmeric", w: 1.15, o: 0.26, dur: 58, delay: -8 },
];

const WEFT: Thread[] = [
  { d: "M220 -60 C 160 220, 300 480, 200 960", tone: "loom", w: 1, o: 0.2, dur: 64, delay: -18 },
  { d: "M800 -60 C 740 260, 880 520, 760 960", tone: "loom", w: 0.9, o: 0.16, dur: 70, delay: -36 },
  { d: "M1380 -60 C 1460 280, 1280 540, 1420 960", tone: "turmeric", w: 1, o: 0.18, dur: 66, delay: -22 },
];

function ThreadPath({ t }: { t: Thread }) {
  return (
    <path
      d={t.d}
      className={`thread thread--${t.tone}`}
      strokeWidth={t.w}
      style={{ "--o": t.o, "--dur": `${t.dur}s`, "--delay": `${t.delay}s` } as CSSProperties}
      vectorEffect="non-scaling-stroke"
    />
  );
}

export function WovenBackground() {
  return (
    <div className="threads" aria-hidden>
      <svg className="threads__field" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g className="threads__warp">
          {WARP.map((t, i) => (
            <ThreadPath key={`w${i}`} t={t} />
          ))}
        </g>
        <g className="threads__weft">
          {WEFT.map((t, i) => (
            <ThreadPath key={`v${i}`} t={t} />
          ))}
        </g>
      </svg>
    </div>
  );
}
