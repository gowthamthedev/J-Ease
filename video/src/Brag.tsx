import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Freeze, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { easeIn, easeInOut, pop, progress, rise } from "./anim";
import cues from "./brag-cues.json";
import { Avatar, Chip, Kinetic, LogoMark, PhoneFrame, ScoreBar, ThreadsBackground, Wordmark } from "./components";
import { C, display, sans } from "./theme";

const S = cues.scenes;
const light: CSSProperties = {
  background: C.surface,
  borderRadius: 26,
  boxShadow: "0 40px 90px -30px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.06)",
};
// Real breakdown for Arjun on the showcase request (scripts/demo-ranking.ts).
const STRANDS = [
  { key: "Skill", pts: 28.5, color: C.brand },
  { key: "Distance", pts: 17.6, color: C.loom400 },
  { key: "Free time", pts: 20, color: C.leaf500 },
  { key: "Trust", pts: 16.6, color: C.turmeric500 },
  { key: "Verified", pts: 5, color: C.turmeric400 },
  { key: "Price", pts: 5, color: C.loom200 },
];

/** Dark stage: glowing threads, a soft brand glow and a vignette; a slow push-in per scene. */
function Stage({ children, glow = "50% 50%", push = 0.04, len = 150 }: { children: ReactNode; glow?: string; push?: number; len?: number }) {
  const frame = useCurrentFrame();
  const z = 1 + push * (1 - progress(frame, 0, len, easeInOut));
  return (
    <AbsoluteFill>
      <ThreadsBackground dark strength={1.5} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 40% at ${glow}, rgba(42,67,201,0.35), transparent 70%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ transform: `scale(${z})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}

/** Two glowing threads cut diagonally across the frame (centre = cut). */
function Cut({ at, dur = 18 }: { at: number; dur?: number }) {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at - dur / 2, at + dur / 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  if (t <= 0 || t >= 1) return null;
  const x = interpolate(t, [0, 1], [-2600, 2600]);
  const band = (w: number, off: number, bg: string, blur = 0): CSSProperties => ({
    position: "absolute",
    top: -500,
    bottom: -500,
    left: 0,
    width: w,
    transform: `translateX(${x + off}px) skewX(-20deg)`,
    background: bg,
    filter: blur ? `blur(${blur}px)` : undefined,
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={band(1700, 0, C.night)} />
      <div style={band(70, 1700, C.turmeric400, 2)} />
      <div style={band(220, 1780, "rgba(240,183,64,0.25)", 30)} />
      <div style={band(40, -70, C.loom400, 2)} />
    </AbsoluteFill>
  );
}

/* 1. Hook: type what you need, then the right people. */
function Hook() {
  const frame = useCurrentFrame();
  const typed = "guitar".slice(0, cues.typing.filter((f) => frame >= f).length);
  const resolved = pop(frame, cues.resolve, 13);
  const lift = progress(frame, cues.resolve, 16);
  const results = [
    { name: "Arjun Mohan", initials: "AM", line: "Advanced guitar · 800 m away · free Saturday 10 am", score: 92, bg: C.loom100, fg: C.brand },
    { name: "Karthik Sundaram", initials: "KS", line: "Expert guitar · 8 km away", score: 78, bg: C.leaf50, fg: C.leaf700 },
    { name: "Rohan Pillai", initials: "RP", line: "Expert guitar · 12 km away", score: 75, bg: C.turmeric50, fg: C.turmeric700 },
  ];
  return (
    <Stage glow="50% 35%" push={0.06} len={75}>
      <div style={{ position: "absolute", left: 360, width: 1200, top: interpolate(lift, [0, 1], [440, 150]) }}>
        <div
          style={{
            ...light,
            height: 118,
            borderRadius: 30,
            display: "flex",
            alignItems: "center",
            padding: "0 40px",
            gap: 22,
            boxShadow: `0 0 0 ${frame < cues.resolve ? 8 : 0}px rgba(93,116,222,0.45), 0 40px 90px -30px rgba(0,0,0,0.65)`,
          }}
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <span style={{ fontFamily: sans, fontSize: 56, fontWeight: 500, color: C.ink }}>{typed}</span>
          {frame < cues.resolve && Math.floor(frame / 8) % 2 === 0 && <span style={{ width: 3, height: 58, background: C.ink, marginLeft: -14 }} />}
          <span style={{ marginLeft: "auto", opacity: resolved, transform: `scale(${0.7 + 0.3 * resolved})` }}>
            <Chip tone="loom" style={{ fontSize: 30, padding: "10px 20px" }}>Guitar near Peelamedu</Chip>
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 26 }}>
          {results.map((r, i) => {
            const p = pop(frame, cues.cards[i], 14);
            return (
              <div key={r.name} style={{ ...light, borderRadius: 22, padding: "22px 30px", display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px) scale(${0.94 + 0.06 * p})` }}>
                <span style={{ fontFamily: display, fontWeight: 800, fontSize: 30, color: C.muted, width: 24 }}>{i + 1}</span>
                <Avatar initials={r.initials} size={70} bg={r.bg} color={r.fg} />
                <div style={{ flex: 1, fontFamily: sans }}>
                  <div style={{ fontWeight: 700, fontSize: 32, color: C.ink }}>{r.name}</div>
                  <div style={{ fontSize: 22, color: C.muted }}>{r.line}</div>
                </div>
                <ScoreBar score={r.score} start={cues.cards[i] + 2} width={240} height={14} dur={12} />
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
}

/* 2. Reveal. */
function Reveal() {
  const frame = useCurrentFrame() + S.reveal;
  const tile = pop(frame, cues.logoHit - 4, 11);
  const word = progress(frame, cues.logoHit + 6, 18);
  return (
    <Stage push={0.05} len={90}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 46 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ transform: `scale(${tile}) rotate(${(1 - tile) * -14}deg)`, filter: "drop-shadow(0 20px 50px rgba(42,67,201,0.6))" }}>
            <LogoMark size={190} tile="#2a43c9" />
          </div>
          <div style={{ clipPath: `inset(0 ${100 - word * 100}% 0 0)`, transform: `translateX(${(1 - word) * -24}px)` }}>
            <Wordmark size={180} color="#ffffff" />
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          <Kinetic text="Someone nearby can help." size={84} color="#ffffff" start={cues.logoHit + 16 - S.reveal} gap={4} />
        </div>
        <div style={{ ...rise(frame, cues.logoHit + 34, 14), fontFamily: sans, fontSize: 34, color: "rgba(233,235,245,0.7)" }}>
          Tutors, repairs, tailoring and 171 skills across Tamil Nadu.
        </div>
      </AbsoluteFill>
    </Stage>
  );
}

/* 3. Every match explains itself (the poster frame lives here). */
function Explain() {
  const frame = useCurrentFrame() + S.explain;
  const cardIn = pop(frame, cues.explainCard, 14);
  return (
    <Stage glow="35% 55%" push={0.04} len={165}>
      <div style={{ position: "absolute", top: 96, width: "100%" }}>
        <Kinetic text="Every match explains itself." size={96} color="#ffffff" start={S.explain + 4 - S.explain} gap={4} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 330, width: 840, opacity: Math.min(1, cardIn * 1.4), transform: `translateY(${(1 - cardIn) * 50}px) scale(${0.94 + 0.06 * cardIn})` }}>
        <div style={{ ...light, padding: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <Avatar initials="AM" size={96} />
            <div style={{ flex: 1, fontFamily: sans }}>
              <div style={{ fontFamily: display, fontWeight: 700, fontSize: 44, color: C.ink }}>Arjun Mohan</div>
              <div style={{ fontSize: 24, color: C.muted }}>Guitar, advanced level</div>
            </div>
            <Chip tone="warn" style={{ fontSize: 22 }}>Fully verified</Chip>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "26px 0" }}>
            <Chip tone="good">800 m away</Chip>
            <Chip tone="good">Free Saturday 10 am</Chip>
            <Chip tone="good">4.8★ from 21 reviews</Chip>
          </div>
          <div style={{ fontFamily: sans, fontSize: 22, color: C.muted, marginBottom: 12 }}>Match score</div>
          <ScoreBar score={92} start={cues.barFill[0] - S.explain} width={620} height={24} dur={cues.barFill[1] - cues.barFill[0]} parts={STRANDS.map((s) => ({ key: s.key, color: s.color, pts: s.pts }))} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 1090, top: 318, width: 680 }}>
        {STRANDS.map((s, i) => {
          const p = progress(frame, cues.strands[i], 20);
          return (
            <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 20, height: 82, opacity: p, transform: `translateX(${(1 - p) * -260}px)` }}>
              <span
                style={{
                  width: 40 + s.pts * 5,
                  height: 24,
                  borderRadius: 99,
                  background: `repeating-linear-gradient(135deg, rgba(255,255,255,0.25) 0 4px, transparent 4px 9px), ${s.color}`,
                  boxShadow: `0 0 24px ${s.color}88`,
                }}
              />
              <span style={{ fontFamily: sans, fontSize: 34, fontWeight: 600, color: "#e9ebf5", flex: 1 }}>{s.key}</span>
              <span style={{ fontFamily: display, fontWeight: 800, fontSize: 40, color: "#ffffff", fontVariantNumeric: "tabular-nums" }}>+{s.pts}</span>
            </div>
          );
        })}
      </div>
    </Stage>
  );
}

/* 4. Request, accept, chat. */
function Flow() {
  const frame = useCurrentFrame() + S.flow;
  const phone = progress(frame, cues.phoneIn, 22);
  const notif = progress(frame, cues.notification - 4, 14);
  const accepted = frame >= cues.accepted;
  const bubble = (i: number) => pop(frame, cues.bubbles[i], 13);
  return (
    <Stage glow="70% 50%" push={0.04} len={135}>
      <div style={{ position: "absolute", left: 170, top: 300 }}>
        {["Request.", "Accept.", "Chat."].map((w, i) => (
          <div key={w} style={{ ...rise(frame, S.flow + 4 + i * 14, 50, 18), fontFamily: display, fontWeight: 800, fontSize: 150, letterSpacing: "-0.03em", lineHeight: 1.02, color: i === 2 ? "#98a8ff" : "#ffffff" }}>
            {w}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", right: 300, top: 104, opacity: phone, transform: `translateY(${(1 - phone) * 140}px) rotate(${(1 - phone) * 5}deg)` }}>
        <PhoneFrame>
          <div style={{ position: "absolute", inset: 0, padding: "70px 18px 18px", display: "flex", flexDirection: "column", gap: 14, fontFamily: sans }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <LogoMark size={34} />
              <span style={{ fontWeight: 700, fontSize: 19, color: C.brand }}>Beginner guitar lessons</span>
            </div>
            <div style={{ background: C.surface, borderRadius: 18, padding: 16, border: `1.5px solid ${C.line}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar initials="PR" size={46} bg={C.turmeric50} color={C.turmeric700} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 19, color: C.ink }}>Priya invited you</div>
                  <div style={{ fontSize: 15, color: C.muted }}>Saturday 10 am, Peelamedu</div>
                </div>
              </div>
              <div
                style={{
                  marginTop: 14,
                  height: 50,
                  borderRadius: 14,
                  background: accepted ? C.leaf500 : C.brand,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 19,
                  transform: frame >= cues.tap && frame < cues.tap + 6 ? "scale(0.95)" : "none",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {accepted ? "Accepted ✓" : "Accept request"}
                {frame >= cues.tap && frame < cues.tap + 26 && (
                  <span style={{ position: "absolute", width: 40, height: 40, borderRadius: 99, background: "rgba(255,255,255,0.45)", transform: `scale(${interpolate(frame, [cues.tap, cues.tap + 26], [0, 9])})`, opacity: interpolate(frame, [cues.tap, cues.tap + 26], [0.8, 0]) }} />
                )}
              </div>
            </div>
            {accepted && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6 }}>
                {[
                  { t: "Hi Arjun! Is Saturday 10 am okay?", mine: false },
                  { t: "Perfect. Bring your guitar!", mine: true },
                ].map((b, i) => (
                  <div key={b.t} style={{ alignSelf: b.mine ? "flex-end" : "flex-start", maxWidth: "80%", opacity: Math.min(1, bubble(i) * 1.5), transform: `scale(${0.85 + 0.15 * bubble(i)})`, transformOrigin: b.mine ? "100% 100%" : "0 100%" }}>
                    <div style={{ padding: "12px 16px", borderRadius: 20, background: b.mine ? C.brand : C.surface, color: b.mine ? "#fff" : C.ink, fontSize: 19, boxShadow: b.mine ? "none" : `0 0 0 1.5px ${C.line}` }}>{b.t}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ position: "absolute", left: 12, right: 12, top: 12, transform: `translateY(${interpolate(notif, [0, 1], [-150, 46])}px)`, opacity: 1 - progress(frame, cues.tap - 16, 12, easeIn) }}>
            <div style={{ background: "rgba(255,255,255,0.97)", borderRadius: 22, padding: 14, display: "flex", gap: 12, alignItems: "center", boxShadow: "0 20px 40px -16px rgba(0,0,0,0.45)" }}>
              <LogoMark size={44} />
              <div style={{ fontFamily: sans }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: C.ink }}>J-Ease</div>
                <div style={{ fontSize: 15, color: C.muted }}>Priya invited you to help with &ldquo;Beginner guitar lessons&rdquo;</div>
              </div>
            </div>
          </div>
        </PhoneFrame>
      </div>
    </Stage>
  );
}

/* 5. Scale. */
function Scale() {
  const frame = useCurrentFrame() + S.scale;
  const stats = [
    { n: 1000, suffix: "+", label: "people" },
    { n: 171, suffix: "", label: "skills" },
    { n: 70, suffix: "", label: "towns and cities" },
  ];
  return (
    <Stage push={0.05} len={60}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 40 }}>
        {stats.map((s, i) => {
          const p = progress(frame, cues.counters[0] + i * 4, cues.counters[1] - cues.counters[0]);
          return (
            <div key={s.label} style={{ width: 480, textAlign: "center", ...rise(frame, S.scale + i * 4, 40, 14) }}>
              <div style={{ fontFamily: display, fontWeight: 800, fontSize: 150, color: "#ffffff", letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                {Math.round(s.n * p).toLocaleString("en-IN")}
                <span style={{ color: C.turmeric400 }}>{p > 0.98 ? s.suffix : ""}</span>
              </div>
              <div style={{ fontFamily: sans, fontSize: 38, color: "rgba(233,235,245,0.75)", marginTop: 12 }}>{s.label}</div>
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", bottom: 150, width: "100%", textAlign: "center", ...rise(frame, S.scale + 16, 16), fontFamily: sans, fontSize: 32, color: "rgba(233,235,245,0.6)" }}>
        Already live across Tamil Nadu
      </div>
    </Stage>
  );
}

/* 6. Outro. */
function Outro() {
  const frame = useCurrentFrame() + S.outro;
  const mark = pop(frame, cues.outroHit, 11);
  const word = progress(frame, cues.outroHit + 6, 16);
  return (
    <Stage push={0.03} len={75}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 44 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ transform: `scale(${mark})`, filter: "drop-shadow(0 20px 50px rgba(42,67,201,0.6))" }}>
            <LogoMark size={160} tile="#2a43c9" />
          </div>
          <div style={{ clipPath: `inset(0 ${100 - word * 100}% 0 0)` }}>
            <Wordmark size={150} color="#ffffff" />
          </div>
        </div>
        <div style={{ ...rise(frame, cues.outroHit + 14, 18), padding: "20px 46px", borderRadius: 999, background: C.surface, color: C.brand, fontFamily: sans, fontWeight: 700, fontSize: 46, boxShadow: "0 0 60px rgba(42,67,201,0.55)" }}>
          jease.vercel.app
        </div>
        <div style={{ ...rise(frame, cues.outroHit + 24, 10), fontFamily: sans, fontSize: 28, color: "rgba(233,235,245,0.65)" }}>Built for HACKNOVA 2026</div>
      </AbsoluteFill>
    </Stage>
  );
}

const SCENES = [
  { from: S.hook, to: S.reveal, C: Hook },
  { from: S.reveal, to: S.explain, C: Reveal },
  { from: S.explain, to: S.flow, C: Explain },
  { from: S.flow, to: S.scale, C: Flow },
  { from: S.scale, to: S.outro, C: Scale },
  { from: S.outro, to: cues.duration, C: Outro },
];

export function Brag() {
  return (
    <AbsoluteFill style={{ background: C.night }}>
      {/* Frame 0 shows the poster frame so every platform's thumbnail is a strong, settled shot. */}
      <Freeze frame={cues.poster} active={(f) => f === 0}>
        {SCENES.map(({ from, to, C: Scene }) => (
          <Sequence key={from} from={from} durationInFrames={to - from}>
            <Scene />
          </Sequence>
        ))}
        {[S.reveal, S.explain, S.flow, S.scale, S.outro].map((at) => (
          <Cut key={at} at={at} />
        ))}
      </Freeze>
      <Audio src={staticFile("brag-audio.wav")} />
    </AbsoluteFill>
  );
}
