import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { easeInOut, pop, progress, rise } from "./anim";
import { C, J_PATH, brandFont, display, sans } from "./theme";

/** Paper background with slowly drifting blue/turmeric threads (the app's background, bigger). */
export function ThreadsBackground({ dark = false, strength = 1 }: { dark?: boolean; strength?: number }) {
  const frame = useCurrentFrame();
  const threads = [
    { y: 180, amp: 90, color: C.loom400, w: 2.2, speed: 0.6, o: 0.35 },
    { y: 420, amp: 120, color: C.turmeric500, w: 2.6, speed: 0.45, o: 0.4 },
    { y: 700, amp: 100, color: C.loom400, w: 1.8, speed: 0.5, o: 0.28 },
    { y: 900, amp: 80, color: C.turmeric500, w: 2, speed: 0.38, o: 0.3 },
  ];
  return (
    <AbsoluteFill style={{ background: dark ? C.night : C.paper }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {threads.map((t, i) => {
          const shift = Math.sin((frame / 60) * t.speed + i) * 40;
          const d = `M -100 ${t.y + shift} C 400 ${t.y - t.amp + shift}, 900 ${t.y + t.amp - shift}, 1400 ${t.y - shift} S 2000 ${t.y + t.amp * 0.6}, 2100 ${t.y}`;
          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={t.color}
              strokeWidth={t.w}
              strokeLinecap="round"
              strokeDasharray="4 26 220 60"
              strokeDashoffset={-frame * (1.4 + t.speed)}
              opacity={t.o * strength * (dark ? 0.8 : 1)}
            />
          );
        })}
      </svg>
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse 60% 55% at 50% 50%, ${dark ? C.night : C.paper} 30%, transparent 100%)`, opacity: 0.7 }}
      />
    </AbsoluteFill>
  );
}

/** Words rise in one after another. */
export function Kinetic({
  text,
  start = 0,
  size = 96,
  color = C.ink,
  weight = 800,
  gap = 4,
  style,
  align = "center",
}: {
  text: string;
  start?: number;
  size?: number;
  color?: string;
  weight?: number;
  gap?: number;
  style?: CSSProperties;
  align?: "center" | "left";
}) {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div
      style={{
        fontFamily: display,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: "-0.02em",
        color,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.26,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const p = progress(frame, start + i * gap, 18);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08 }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 110}%)`, opacity: Math.min(1, p * 1.6) }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
}

/** Small pill label above a scene title. */
export function Pill({ children, start = 0, tone = "loom" }: { children: ReactNode; start?: number; tone?: "loom" | "turmeric" | "leaf" }) {
  const frame = useCurrentFrame();
  const colors = { loom: [C.loom50, C.brand], turmeric: [C.turmeric50, C.turmeric700], leaf: [C.leaf50, C.leaf700] }[tone];
  return (
    <div
      style={{
        ...rise(frame, start, 14, 16),
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 20px",
        borderRadius: 999,
        background: colors[0],
        color: colors[1],
        fontFamily: sans,
        fontWeight: 600,
        fontSize: 26,
      }}
    >
      <span style={{ width: 10, height: 10, borderRadius: 99, background: colors[1] }} />
      {children}
    </div>
  );
}

export function LogoMark({ size = 120, tile = C.brand }: { size?: number; tile?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <rect width="100" height="100" rx="21" fill={tile} />
      <path d={J_PATH} fill="#fff" />
    </svg>
  );
}

export function Wordmark({ size = 110, color = C.brand }: { size?: number; color?: string }) {
  return <span style={{ fontFamily: brandFont, fontWeight: 700, fontSize: size, letterSpacing: "-0.03em", color, lineHeight: 1 }}>ease</span>;
}

/** Browser window chrome around content. */
export function BrowserFrame({ children, width, height, url = "jease.vercel.app", dark = false }: { children: ReactNode; width: number; height: number; url?: string; dark?: boolean }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 22,
        overflow: "hidden",
        background: dark ? C.nightSurface : C.surface,
        boxShadow: "0 50px 100px -40px rgba(13,31,134,0.45), 0 0 0 1px rgba(16,20,50,0.08)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ height: 52, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", background: dark ? "#1b1f33" : "#f0f1f6", flexShrink: 0 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />
        ))}
        <div
          style={{
            marginLeft: 18,
            flex: 1,
            maxWidth: 520,
            height: 32,
            borderRadius: 10,
            background: dark ? "#262a41" : C.surface,
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            fontFamily: sans,
            fontSize: 17,
            color: dark ? "#9ca1b9" : C.muted,
          }}
        >
          {url}
        </div>
      </div>
      <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
    </div>
  );
}

/** Phone body around content (390×844 logical). */
export function PhoneFrame({ children, scale = 1, style }: { children: ReactNode; scale?: number; style?: CSSProperties }) {
  return (
    <div
      style={{
        width: 420 * scale,
        height: 874 * scale,
        borderRadius: 64 * scale,
        padding: 15 * scale,
        background: "#0f1222",
        boxShadow: "0 60px 120px -40px rgba(13,31,134,0.55), inset 0 0 0 2px #2a2f4a",
        ...style,
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 50 * scale, overflow: "hidden", background: C.paper }}>
        {children}
        <div
          style={{
            position: "absolute",
            top: 12 * scale,
            left: "50%",
            transform: "translateX(-50%)",
            width: 120 * scale,
            height: 34 * scale,
            borderRadius: 99,
            background: "#0f1222",
          }}
        />
      </div>
    </div>
  );
}

export function Shot({ name, style }: { name: string; style?: CSSProperties }) {
  return <Img src={staticFile(`shots/${name}.png`)} style={{ width: "100%", display: "block", ...style }} />;
}

export function Avatar({ initials, size = 64, bg = C.loom100, color = C.brand }: { initials: string; size?: number; bg?: string; color?: string }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: 99,
        background: bg,
        color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: display,
        fontWeight: 700,
        fontSize: size * 0.36,
        flexShrink: 0,
      }}
    >
      {initials}
    </span>
  );
}

export const STRANDS = [
  { key: "Skill", color: C.brand, pts: 28 },
  { key: "Distance", color: C.loom400, pts: 17 },
  { key: "Free time", color: C.leaf500, pts: 20 },
  { key: "Trust", color: C.turmeric500, pts: 17 },
  { key: "Verified", color: C.turmeric400, pts: 5 },
  { key: "Price", color: C.loom200, pts: 5 },
];

/** The woven match-score bar, filling over `dur` frames. */
export function ScoreBar({ score, start = 0, width = 360, height = 16, parts = STRANDS, dur = 30 }: { score: number; start?: number; width?: number; height?: number; parts?: typeof STRANDS; dur?: number }) {
  const frame = useCurrentFrame();
  const p = progress(frame, start, dur);
  const total = parts.reduce((s, x) => s + x.pts, 0);
  const scale = score / total;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width, height, borderRadius: 99, background: C.paper, boxShadow: `inset 0 0 0 1.5px ${C.line}`, overflow: "hidden", display: "flex" }}>
        <div style={{ display: "flex", width: "100%", height: "100%", transform: `scaleX(${p})`, transformOrigin: "0 50%" }}>
          {parts.map((s) => (
            <span
              key={s.key}
              style={{
                width: `${s.pts * scale}%`,
                height: "100%",
                background: `repeating-linear-gradient(135deg, rgba(255,255,255,0.25) 0 4px, transparent 4px 9px), ${s.color}`,
              }}
            />
          ))}
        </div>
      </div>
      <span style={{ fontFamily: display, fontWeight: 800, fontSize: height * 2.2, color: C.brandDeep, minWidth: height * 3, fontVariantNumeric: "tabular-nums" }}>
        {Math.round(score * p)}
      </span>
    </div>
  );
}

export function Chip({ children, tone = "neutral", style }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "loom"; style?: CSSProperties }) {
  const t = { neutral: [C.paper, C.muted], good: [C.leaf50, C.leaf700], warn: [C.turmeric50, C.turmeric700], loom: [C.loom50, C.brand] }[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 999, background: t[0], color: t[1], fontFamily: sans, fontWeight: 600, fontSize: 20, ...style }}>
      {children}
    </span>
  );
}

/** Two thick threads sweep across the frame to hide a cut (centre = cut frame). */
export function ThreadWipe({ at, dur = 22 }: { at: number; dur?: number }) {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at - dur / 2, at + dur / 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  if (t <= 0 || t >= 1) return null;
  const x = interpolate(t, [0, 1], [-2400, 2400]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -400, bottom: -400, left: 0, width: 1500, transform: `translateX(${x}px) skewX(-18deg)`, background: C.brand }} />
      <div style={{ position: "absolute", top: -400, bottom: -400, left: 0, width: 160, transform: `translateX(${x + 1500}px) skewX(-18deg)`, background: C.turmeric400 }} />
      <div style={{ position: "absolute", top: -400, bottom: -400, left: 0, width: 60, transform: `translateX(${x - 120}px) skewX(-18deg)`, background: C.loom400 }} />
    </AbsoluteFill>
  );
}

/** Spring-in scale helper for cards. */
export function usePopIn(delay = 0) {
  const frame = useCurrentFrame();
  const s = pop(frame, delay);
  return { transform: `scale(${0.92 + 0.08 * s}) translateY(${(1 - s) * 30}px)`, opacity: Math.min(1, s * 1.4) };
}
