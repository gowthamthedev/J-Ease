import type { CSSProperties } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { easeIn, easeInOut, exitFade, pop, progress, rise } from "./anim";
import {
  Avatar,
  BrowserFrame,
  Chip,
  Kinetic,
  LogoMark,
  PhoneFrame,
  Pill,
  STRANDS,
  ScoreBar,
  Shot,
  ThreadsBackground,
  Wordmark,
  usePopIn,
} from "./components";
import { PLACES } from "./places";
import { C, display, sans } from "./theme";

const card: CSSProperties = {
  background: C.surface,
  borderRadius: 26,
  boxShadow: "0 1px 2px rgba(16,20,50,0.05), 0 30px 60px -34px rgba(13,31,134,0.4)",
  border: `1.5px solid ${C.line}`,
};

/* ------------------------------------------------------------------ 1. Hook */
export function Hook() {
  const frame = useCurrentFrame();
  const lines = [
    { text: "Your fan stopped working.", tone: C.brand },
    { text: "Your son needs a maths tutor.", tone: C.turmeric500 },
    { text: "Your blouse is due on Friday.", tone: C.leaf500 },
  ];
  const out = exitFade(frame, 165, 14);
  return (
    <AbsoluteFill>
      <ThreadsBackground strength={0.7} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26, opacity: out, transform: `translateY(${(1 - out) * -30}px)` }}>
        {lines.map((l, i) => {
          const start = 8 + i * 38;
          const p = progress(frame, start, 20);
          return (
            <div key={l.text} style={{ display: "flex", alignItems: "center", gap: 28, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
              <span style={{ width: 22, height: 22, borderRadius: 99, background: l.tone, transform: `scale(${pop(frame, start + 4)})` }} />
              <span style={{ fontFamily: display, fontWeight: 800, fontSize: 92, color: C.ink, letterSpacing: "-0.025em" }}>{l.text}</span>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* --------------------------------------------------------------- 2. Problem */
export function Problem() {
  const frame = useCurrentFrame();
  const out = exitFade(frame, 210, 16);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <ThreadsBackground strength={0.4} />
      <div style={{ position: "absolute", left: 170, top: 50, width: 760, height: 980 }}>
        {PLACES.map((p, i) => {
          const s = pop(frame, 6 + (i % 23) * 2 + Math.floor(i / 23) * 5, 18);
          const drift = Math.sin(frame / 25 + i) * 3;
          return (
            <span
              key={p.name}
              style={{
                position: "absolute",
                left: p.x - 7,
                top: p.y - 7 + drift,
                width: 14,
                height: 14,
                borderRadius: 99,
                background: i % 3 === 0 ? C.turmeric400 : C.loom400,
                opacity: 0.25 + 0.35 * s,
                transform: `scale(${s})`,
              }}
            />
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 1000, top: 330, width: 820 }}>
        <Kinetic text="The right person is probably two streets away." size={78} align="left" start={14} gap={3} />
        <div style={{ height: 34 }} />
        <Kinetic text="You just don't know them yet." size={56} align="left" weight={600} color={C.muted} start={92} gap={3} />
      </div>
    </AbsoluteFill>
  );
}

/* ---------------------------------------------------------------- 3. Reveal */
export function Reveal() {
  const frame = useCurrentFrame();
  const draw = (start: number) => 1 - progress(frame, start, 34, easeInOut);
  const tile = pop(frame, 30, 11);
  const j = progress(frame, 44, 16);
  const word = progress(frame, 54, 22);
  const out = exitFade(frame, 180, 14);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <ThreadsBackground strength={1.1} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
          <path d="M -50 470 C 500 300, 760 720, 960 540 S 1500 360, 1980 560" fill="none" stroke={C.loom400} strokeWidth="14" strokeLinecap="round" strokeDasharray="2400" strokeDashoffset={2400 * draw(0)} opacity={1 - progress(frame, 70, 30)} />
          <path d="M -50 640 C 520 760, 760 330, 960 540 S 1480 720, 1980 500" fill="none" stroke={C.turmeric500} strokeWidth="14" strokeLinecap="round" strokeDasharray="2400" strokeDashoffset={2400 * draw(8)} opacity={1 - progress(frame, 74, 30)} />
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ transform: `scale(${tile}) rotate(${(1 - tile) * -12}deg)` }}>
            <svg viewBox="0 0 100 100" width={190} height={190}>
              <rect width="100" height="100" rx="21" fill={C.brand} />
              <path d="M35.3 17.8H71.3V58C71.3 72.6 62.6 81.8 49 81.8C40.4 81.8 33.4 77.9 28.9 71.8L36.7 63.3C39.6 67.6 43.6 70.7 49 70.7C55 70.7 58.4 66.4 58.4 57.6V28.9H35.3Z" fill="#fff" opacity={j} transform={`translate(0 ${(1 - j) * 10})`} />
            </svg>
          </div>
          <div style={{ clipPath: `inset(0 ${100 - word * 100}% 0 0)`, transform: `translateX(${(1 - word) * -20}px)` }}>
            <Wordmark size={176} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 700, ...rise(frame, 90, 20, 22), fontFamily: sans, fontSize: 40, fontWeight: 500, color: C.muted }}>
          Local skills, matched intelligently.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* ---------------------------------------------------------------- 4. Search */
const RESULTS = [
  { name: "Arjun Mohan", initials: "AM", line: "Advanced guitar, 800 m away", score: 92, bg: C.loom100, fg: C.brand },
  { name: "Karthik Sundaram", initials: "KS", line: "Expert guitar, 3.0 km away", score: 84, bg: C.leaf50, fg: C.leaf700 },
  { name: "Divya Narayanan", initials: "DN", line: "Capable guitar, 5.3 km away", score: 77, bg: C.loom50, fg: C.loom400 },
  { name: "Rohan Pillai", initials: "RP", line: "Expert guitar, 12 km away", score: 70, bg: C.turmeric50, fg: C.turmeric700 },
];

export function Search() {
  const frame = useCurrentFrame();
  const typed = "guitar".slice(0, Math.max(0, Math.floor((frame - 30) / 6)));
  const resolved = pop(frame, 70);
  const km = Math.round(interpolate(frame, [190, 240], [3, 15], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut }));
  const shown = km >= 15 ? 4 : km >= 8 ? 3 : 2;
  const out = exitFade(frame, 300, 12);
  const caret = Math.floor(frame / 15) % 2 === 0 && frame < 75;
  const enter = progress(frame, 0, 26);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <ThreadsBackground strength={0.5} />
      <div style={{ position: "absolute", left: 110, top: 300, width: 560 }}>
        <Pill start={4}>Search like you talk</Pill>
        <div style={{ height: 30 }} />
        <Kinetic text="Just say what you need." size={92} align="left" start={10} />
        <Kinetic text="Distance you control." size={92} align="left" start={150} color={C.brand} />
        <p style={{ ...rise(frame, 30, 16), fontFamily: sans, fontSize: 30, color: C.muted, lineHeight: 1.4, marginTop: 30 }}>
          171 skills across 23 kinds of help. Everyday words like “fan repair” or “maths tuition” find the right people.
        </p>
      </div>
      <div style={{ position: "absolute", left: 720, top: 120, transform: `translateY(${(1 - enter) * 80}px)`, opacity: enter }}>
        <BrowserFrame width={1100} height={840}>
          <div style={{ background: C.paper, position: "absolute", inset: 0, padding: 34, display: "flex", gap: 30 }}>
            <div style={{ width: 250, display: "flex", flexDirection: "column", gap: 22, fontFamily: sans }}>
              <div style={{ fontWeight: 700, fontSize: 22, color: C.ink }}>Filters</div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 600, color: C.ink }}>
                  <span>Within</span>
                  <span style={{ color: C.brand }}>{km} km</span>
                </div>
                <div style={{ position: "relative", height: 8, borderRadius: 99, background: C.line, marginTop: 14 }}>
                  <div style={{ position: "absolute", inset: 0, width: `${(km / 30) * 100}%`, borderRadius: 99, background: C.brand }} />
                  <div
                    style={{
                      position: "absolute",
                      top: -8,
                      left: `calc(${(km / 30) * 100}% - 12px)`,
                      width: 24,
                      height: 24,
                      borderRadius: 99,
                      background: C.brand,
                      boxShadow: frame > 185 && frame < 245 ? `0 0 0 10px ${C.loom100}` : "0 2px 6px rgba(0,0,0,0.2)",
                    }}
                  />
                </div>
              </div>
              {["Session type", "Free on", "Minimum rating"].map((l) => (
                <div key={l}>
                  <div style={{ fontSize: 17, fontWeight: 600, color: C.ink, marginBottom: 8 }}>{l}</div>
                  <div style={{ height: 44, borderRadius: 12, background: C.surface, border: `1.5px solid ${C.line}` }} />
                </div>
              ))}
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", gap: 12 }}>
                <div
                  style={{
                    flex: 1,
                    height: 64,
                    borderRadius: 14,
                    background: C.surface,
                    border: `2px solid ${frame > 25 && frame < 80 ? C.loom400 : C.line}`,
                    boxShadow: frame > 25 && frame < 80 ? `0 0 0 6px ${C.loom100}` : "none",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 22px",
                    fontFamily: sans,
                    fontSize: 28,
                    color: C.ink,
                  }}
                >
                  {typed}
                  {caret && <span style={{ width: 2, height: 32, background: C.ink, marginLeft: 2 }} />}
                </div>
                <div style={{ height: 64, padding: "0 30px", borderRadius: 14, background: C.brand, color: "#fff", display: "flex", alignItems: "center", fontFamily: sans, fontWeight: 700, fontSize: 24 }}>Search</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: sans, fontSize: 21, color: C.muted, opacity: resolved, transform: `translateY(${(1 - resolved) * 10}px)` }}>
                <b style={{ color: C.ink, fontVariantNumeric: "tabular-nums" }}>{shown}</b> people near Gandhipuram for
                <Chip tone="loom" style={{ transform: `scale(${0.8 + 0.2 * resolved})` }}>Guitar</Chip>
              </div>
              {RESULTS.slice(0, shown).map((r, i) => {
                const delay = i < 2 ? 84 + i * 10 : i === 2 ? 212 : 236;
                const p = pop(frame, delay, 15);
                return (
                  <div key={r.name} style={{ ...card, borderRadius: 18, padding: "18px 22px", display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 24}px)` }}>
                    <span style={{ fontFamily: display, fontWeight: 700, fontSize: 20, color: C.muted, width: 18 }}>{i + 1}</span>
                    <Avatar initials={r.initials} size={54} bg={r.bg} color={r.fg} />
                    <div style={{ flex: 1, fontFamily: sans }}>
                      <div style={{ fontWeight: 700, fontSize: 24, color: C.ink }}>{r.name}</div>
                      <div style={{ fontSize: 19, color: C.muted }}>{r.line}</div>
                    </div>
                    <ScoreBar score={r.score} start={delay + 6} width={210} height={12} />
                  </div>
                );
              })}
            </div>
          </div>
        </BrowserFrame>
      </div>
    </AbsoluteFill>
  );
}

/* -------------------------------------------------------------- 5. Matching */
export function Matching() {
  const frame = useCurrentFrame();
  const cardIn = usePopIn(10);
  const burst = progress(frame, 120, 40, easeInOut);
  const out = exitFade(frame, 360, 14);
  let acc = 0;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <ThreadsBackground strength={0.6} />
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center" }}>
        <Pill start={0}>The intelligent part</Pill>
        <div style={{ height: 22 }} />
        <Kinetic text="Every match explains itself." size={88} start={6} />
      </div>
      <div style={{ position: "absolute", left: 180, top: 380, width: 820, ...cardIn }}>
        <div style={{ ...card, padding: 36 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <Avatar initials="AM" size={92} />
            <div style={{ flex: 1, fontFamily: sans }}>
              <div style={{ fontFamily: display, fontWeight: 700, fontSize: 40, color: C.ink }}>Arjun Mohan</div>
              <div style={{ fontSize: 24, color: C.muted }}>Guitarist, ECE graduate from CIT</div>
            </div>
            <Chip tone="warn" style={{ fontSize: 22 }}>Fully verified</Chip>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "26px 0" }}>
            <Chip tone="good">800 m away</Chip>
            <Chip tone="good">Free Saturday 10 am</Chip>
            <Chip tone="good">4.8★ from 21 reviews</Chip>
            <Chip>₹250/hr</Chip>
          </div>
          <div style={{ fontFamily: sans, fontSize: 20, color: C.muted, marginBottom: 10 }}>Match score</div>
          <ScoreBar score={92} start={44} width={620} height={22} dur={40} />
        </div>
      </div>
      {/* Strands fly out of the bar into an explained breakdown. */}
      <div style={{ position: "absolute", left: 1080, top: 330, width: 660 }}>
        {STRANDS.map((s, i) => {
          acc += s.pts;
          const p = progress(frame, 120 + i * 9, 30);
          return (
            <div
              key={s.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                height: 78,
                opacity: p,
                transform: `translateX(${(1 - p) * -320}px) scale(${0.9 + 0.1 * p})`,
                fontFamily: sans,
              }}
            >
              <span style={{ width: 120 * (s.pts / 28) + 30, height: 22, borderRadius: 99, background: `repeating-linear-gradient(135deg, rgba(255,255,255,0.25) 0 4px, transparent 4px 9px), ${s.color}` }} />
              <span style={{ fontSize: 30, fontWeight: 600, color: C.ink, flex: 1 }}>{s.key}</span>
              <span style={{ fontFamily: display, fontWeight: 800, fontSize: 36, color: C.brandDeep, fontVariantNumeric: "tabular-nums" }}>+{s.pts}</span>
            </div>
          );
        })}
        <div style={{ height: 2, background: C.line, margin: "10px 0 16px", transform: `scaleX(${progress(frame, 190, 20)})`, transformOrigin: "0 50%" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", ...rise(frame, 196, 16), fontFamily: sans }}>
          <span style={{ fontSize: 30, fontWeight: 600, color: C.muted }}>Ranked #1 for &ldquo;Beginner guitar, Saturday 10 am&rdquo;</span>
          <span style={{ fontFamily: display, fontWeight: 800, fontSize: 64, color: C.brand }}>{acc}</span>
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 70, width: "100%", textAlign: "center", ...rise(frame, 240, 16), fontFamily: sans, fontSize: 30, color: C.muted, opacity: burst }}>
        Skill, distance, free time, trust, verification and price. Weighted, transparent, the same every time.
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------- 6. Request → Chat */
function Bubble({ text, mine, start }: { text: string; mine: boolean; start: number }) {
  const frame = useCurrentFrame();
  const p = pop(frame, start, 13);
  return (
    <div style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "78%", opacity: Math.min(1, p * 1.5), transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: mine ? "100% 100%" : "0 100%" }}>
      <div style={{ padding: "12px 16px", borderRadius: 20, background: mine ? C.brand : C.surface, color: mine ? "#fff" : C.ink, fontFamily: sans, fontSize: 19, boxShadow: mine ? "none" : `0 0 0 1.5px ${C.line}` }}>{text}</div>
    </div>
  );
}

export function RequestChat() {
  const frame = useCurrentFrame();
  const words = ["Request.", "Accept.", "Chat."];
  const notif = progress(frame, 34, 20);
  const tap = frame >= 118 && frame < 132;
  const accepted = frame >= 126;
  const phone = progress(frame, 6, 30);
  const out = exitFade(frame, 300, 12);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <ThreadsBackground strength={0.6} />
      <div style={{ position: "absolute", left: 160, top: 300 }}>
        {words.map((w, i) => (
          <div key={w} style={{ ...rise(frame, 8 + i * 42, 40, 20), fontFamily: display, fontWeight: 800, fontSize: 130, letterSpacing: "-0.03em", color: i === 2 ? C.brand : C.ink, lineHeight: 1.05 }}>
            {w}
          </div>
        ))}
        <p style={{ ...rise(frame, 140, 16), fontFamily: sans, fontSize: 30, color: C.muted, maxWidth: 640, marginTop: 30, lineHeight: 1.4 }}>
          Invite up to three people. The first to accept gets a private chat with you. Push notifications keep everyone in sync.
        </p>
      </div>
      <div style={{ position: "absolute", right: 260, top: 100, transform: `translateY(${(1 - phone) * 120}px) rotate(${(1 - phone) * 4}deg)`, opacity: phone }}>
        <PhoneFrame>
          <div style={{ position: "absolute", inset: 0, padding: "64px 18px 18px", display: "flex", flexDirection: "column", gap: 14, fontFamily: sans }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <LogoMark size={34} />
              <span style={{ fontWeight: 700, fontSize: 18, color: C.brand }}>Beginner guitar lessons</span>
            </div>
            <div style={{ ...card, borderRadius: 18, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar initials="PR" size={44} bg={C.turmeric50} color={C.turmeric700} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 18, color: C.ink }}>Priya invited you</div>
                  <div style={{ fontSize: 15, color: C.muted }}>Saturday 10 am, Peelamedu, ₹300</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <div
                  style={{
                    flex: 1,
                    height: 46,
                    borderRadius: 12,
                    background: accepted ? C.leaf500 : C.brand,
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: 18,
                    transform: tap ? "scale(0.95)" : "none",
                    transition: "none",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {accepted ? "Accepted ✓" : "Accept request"}
                  {frame >= 118 && frame < 150 && (
                    <span style={{ position: "absolute", width: 40, height: 40, borderRadius: 99, background: "rgba(255,255,255,0.45)", transform: `scale(${interpolate(frame, [118, 150], [0, 9])})`, opacity: interpolate(frame, [118, 150], [0.8, 0]) }} />
                  )}
                </div>
                {!accepted && <div style={{ height: 46, padding: "0 16px", borderRadius: 12, border: `1.5px solid ${C.line}`, display: "flex", alignItems: "center", fontWeight: 600, color: C.ink, fontSize: 17 }}>Decline</div>}
              </div>
            </div>
            {accepted && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6, flex: 1 }}>
                <Bubble text="Hi Arjun! Is Saturday 10 am okay?" mine={false} start={150} />
                <Bubble text="Perfect. Bring your guitar, we'll start with C, G and Am." mine start={185} />
                <Bubble text="See you then!" mine={false} start={222} />
              </div>
            )}
          </div>
          {/* Push notification drops from the top. */}
          <div style={{ position: "absolute", left: 12, right: 12, top: 12, transform: `translateY(${interpolate(notif, [0, 1], [-140, 44])}px)`, opacity: 1 - progress(frame, 100, 14, easeIn) }}>
            <div style={{ background: "rgba(255,255,255,0.96)", borderRadius: 22, padding: 14, display: "flex", gap: 12, alignItems: "center", boxShadow: "0 20px 40px -16px rgba(0,0,0,0.35)" }}>
              <LogoMark size={42} />
              <div style={{ fontFamily: sans }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: C.ink }}>J-Ease</div>
                <div style={{ fontSize: 15, color: C.muted }}>Priya invited you to help with &ldquo;Beginner guitar lessons&rdquo;</div>
              </div>
            </div>
          </div>
        </PhoneFrame>
      </div>
    </AbsoluteFill>
  );
}

/* ----------------------------------------------------------------- 7. Trust */
export function Trust() {
  const frame = useCurrentFrame();
  const ring = interpolate(frame, [80, 140], [81.7, 82.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  const r = 120;
  const c = 2 * Math.PI * r;
  const ringIn = progress(frame, 20, 50);
  const stamp = pop(frame, 150, 10, 0.5);
  const out = exitFade(frame, 240, 12);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <ThreadsBackground strength={0.6} />
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center" }}>
        <Kinetic text="Trust that's earned, not claimed." size={84} start={0} />
      </div>
      <div style={{ position: "absolute", left: 230, top: 340, width: 760, ...usePopIn(8) }}>
        <div style={{ ...card, padding: 36, fontFamily: sans }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Avatar initials="PR" size={70} bg={C.turmeric50} color={C.turmeric700} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 28, color: C.ink }}>Priya rated Arjun</div>
              <div style={{ fontSize: 20, color: C.muted }}>Beginner guitar lessons</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, margin: "24px 0 18px" }}>
            {[0, 1, 2, 3, 4].map((i) => {
              const s = pop(frame, 24 + i * 7, 9);
              return (
                <svg key={i} viewBox="0 0 24 24" width={58} height={58} style={{ transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -30}deg)` }}>
                  <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill={s > 0.5 ? C.turmeric400 : C.line} />
                </svg>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 10, ...rise(frame, 62, 12) }}>
            <Chip tone="good">Punctual</Chip>
            <Chip tone="good">Skilled</Chip>
            <Chip tone="loom">Endorsed Guitar</Chip>
          </div>
          <p style={{ ...rise(frame, 70, 12), fontSize: 24, color: C.ink, marginTop: 18 }}>&ldquo;Patient, clear and right on time.&rdquo;</p>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1170, top: 330, width: 520, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", width: 300, height: 300, opacity: ringIn, transform: `scale(${0.85 + 0.15 * ringIn})` }}>
          <svg viewBox="0 0 300 300" width={300} height={300} style={{ transform: "rotate(-90deg)" }}>
            <circle cx="150" cy="150" r={r} fill="none" stroke={C.line} strokeWidth="24" />
            <circle cx="150" cy="150" r={r} fill="none" stroke={C.leaf500} strokeWidth="24" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - (ring / 100) * ringIn)} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: display, fontWeight: 800, fontSize: 86, color: C.ink, fontVariantNumeric: "tabular-nums" }}>{ring.toFixed(1)}</span>
            <span style={{ fontFamily: sans, fontSize: 24, color: C.muted }}>trust score</span>
          </div>
          <div style={{ position: "absolute", right: -40, top: 20, ...rise(frame, 138, 10, 14) }}>
            <Chip tone="good" style={{ fontSize: 28, padding: "8px 18px" }}>+1.2</Chip>
          </div>
        </div>
        <div
          style={{
            marginTop: 34,
            transform: `scale(${2.2 - 1.2 * stamp}) rotate(${(1 - stamp) * 12 - 4}deg)`,
            opacity: Math.min(1, stamp * 2),
            border: `4px solid ${C.turmeric500}`,
            color: C.turmeric700,
            background: C.turmeric50,
            borderRadius: 18,
            padding: "12px 26px",
            fontFamily: display,
            fontWeight: 800,
            fontSize: 38,
          }}
        >
          Fully verified
        </div>
        <p style={{ ...rise(frame, 175, 12), fontFamily: sans, fontSize: 24, color: C.muted, textAlign: "center", marginTop: 26 }}>
          Bayesian ratings, quiz-verified skills and client endorsements.
        </p>
      </div>
    </AbsoluteFill>
  );
}

/* ----------------------------------------------------------------- 8. Proof */
const STATS = [
  { n: 1005, label: "people" },
  { n: 171, label: "skills" },
  { n: 3506, label: "jobs completed" },
  { n: 70, label: "towns and cities" },
];
// Fixed pairs of places to connect with threads (by index).
const LINKS = [[0, 20], [20, 40], [3, 55], [12, 60], [30, 45], [5, 33], [8, 50], [25, 65], [16, 42], [2, 48]];

export function Proof() {
  const frame = useCurrentFrame();
  const out = exitFade(frame, 225, 12);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <ThreadsBackground strength={0.5} />
      <div style={{ position: "absolute", left: 140, top: 50, width: 760, height: 980 }}>
        <svg width={760} height={980} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {LINKS.map(([a, b], i) => {
            const pa = PLACES[a % PLACES.length];
            const pb = PLACES[b % PLACES.length];
            const len = Math.hypot(pb.x - pa.x, pb.y - pa.y) * 1.3;
            const p = progress(frame, 70 + i * 6, 30);
            const mx = (pa.x + pb.x) / 2 + (i % 2 ? 60 : -60);
            const my = (pa.y + pb.y) / 2;
            return (
              <path key={i} d={`M ${pa.x} ${pa.y} Q ${mx} ${my} ${pb.x} ${pb.y}`} fill="none" stroke={i % 2 ? C.turmeric500 : C.loom400} strokeWidth={3} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.75} />
            );
          })}
        </svg>
        {PLACES.map((p, i) => {
          const s = pop(frame, 4 + (i % 20) * 2, 12);
          const pulse = 1 + 0.25 * Math.max(0, Math.sin((frame - i * 3) / 8)) * progress(frame, 100, 20);
          return (
            <span
              key={p.name}
              style={{
                position: "absolute",
                left: p.x - 8,
                top: p.y - 8,
                width: 16,
                height: 16,
                borderRadius: 99,
                background: p.region === "Tamil Nadu" ? C.turmeric500 : C.brand,
                transform: `scale(${s * pulse})`,
                boxShadow: `0 0 0 ${6 * s}px ${p.region === "Tamil Nadu" ? "rgba(233,162,27,0.15)" : "rgba(17,40,166,0.12)"}`,
              }}
            />
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 1000, top: 230, width: 800 }}>
        <Pill start={0} tone="leaf">Live now</Pill>
        <div style={{ height: 24 }} />
        <Kinetic text="Already across Tamil Nadu." size={80} align="left" start={6} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, marginTop: 50 }}>
          {STATS.map((s, i) => {
            const p = progress(frame, 40 + i * 10, 50);
            return (
              <div key={s.label} style={{ ...card, padding: "26px 30px", ...rise(frame, 36 + i * 8, 20, 18) }}>
                <div style={{ fontFamily: display, fontWeight: 800, fontSize: 78, color: C.brand, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                  {Math.round(s.n * p).toLocaleString("en-IN")}
                </div>
                <div style={{ fontFamily: sans, fontSize: 28, color: C.muted, marginTop: 8 }}>{s.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ---------------------------------------------------------------- 9. Extras */
export function Extras() {
  const frame = useCurrentFrame();
  const panels = 4;
  const each = 150 / panels;
  const idx = Math.min(panels - 1, Math.floor(frame / each));
  const local = frame - idx * each;
  const slide = progress(local, 0, 12);
  const dark = progress(frame, each * 2 + 10, 14, easeInOut);
  const titles = ["Installs like an app", "Notifications that reach you", "Light and dark, built in", "Photos, profiles and verified skills"];
  return (
    <AbsoluteFill>
      <ThreadsBackground dark={idx === 2 && dark > 0.5} strength={0.5} />
      <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center", opacity: slide, transform: `translateY(${(1 - slide) * 20}px)` }}>
        <span style={{ fontFamily: display, fontWeight: 800, fontSize: 84, letterSpacing: "-0.02em", color: idx === 2 && dark > 0.5 ? "#e9ebf5" : C.ink }}>{titles[idx]}</span>
      </div>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: 170, opacity: slide, transform: `translateX(${(1 - slide) * 120}px)` }}>
        {idx === 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 80 }}>
            <PhoneFrame scale={0.78}>
              <Shot name="phone-home" />
            </PhoneFrame>
            <div style={{ ...card, padding: 22, display: "flex", alignItems: "center", gap: 16, width: 560, transform: `scale(${0.9 + 0.1 * pop(local, 8)})` }}>
              <LogoMark size={64} />
              <div style={{ flex: 1, fontFamily: sans }}>
                <div style={{ fontWeight: 700, fontSize: 26, color: C.ink }}>Install the J-Ease app</div>
                <div style={{ fontSize: 20, color: C.muted }}>Home screen, full screen, works offline</div>
              </div>
              <div style={{ background: C.brand, color: "#fff", borderRadius: 12, padding: "12px 20px", fontFamily: sans, fontWeight: 700, fontSize: 20 }}>Install</div>
            </div>
          </div>
        )}
        {idx === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 820 }}>
            {[
              "Priya invited you to help with “Beginner guitar lessons”",
              "Arjun accepted your request",
              "New message from Arjun",
            ].map((t, i) => {
              const p = pop(local, 4 + i * 7, 13);
              return (
                <div key={t} style={{ ...card, borderRadius: 24, padding: 20, display: "flex", gap: 16, alignItems: "center", opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * -40}px)` }}>
                  <LogoMark size={52} />
                  <div style={{ fontFamily: sans }}>
                    <div style={{ fontWeight: 700, fontSize: 22, color: C.ink }}>J-Ease <span style={{ fontWeight: 400, color: C.muted, fontSize: 18 }}>now</span></div>
                    <div style={{ fontSize: 22, color: C.muted }}>{t}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {idx === 2 && (
          <div style={{ position: "relative", width: 1240, height: 775 }}>
            <BrowserFrame width={1240} height={775} dark={dark > 0.5}>
              <Shot name="home-light" />
              <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - dark * 100}% 0 0)` }}>
                <Shot name="home-dark" />
              </div>
              <div style={{ position: "absolute", top: 0, bottom: 0, left: `${dark * 100}%`, width: 4, background: C.turmeric400, opacity: dark > 0 && dark < 1 ? 1 : 0 }} />
            </BrowserFrame>
          </div>
        )}
        {idx === 3 && (
          <div style={{ ...card, width: 1100, padding: 36, display: "flex", gap: 36, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 260 }}>
              <div style={{ width: 180, height: 180, borderRadius: 99, background: `linear-gradient(135deg, ${C.loom200}, ${C.turmeric400})`, transform: `scale(${pop(local, 4)})` }} />
              <div style={{ fontFamily: display, fontWeight: 700, fontSize: 32, color: C.ink }}>Meena K</div>
              <Chip tone="warn">Quiz-verified</Chip>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 24, color: C.ink, marginBottom: 14 }}>Work photos</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                {[
                  [C.turmeric400, C.chili500],
                  [C.loom400, C.loom100],
                  [C.leaf500, C.leaf50],
                  [C.brand, C.turmeric400],
                ].map(([a, b], i) => {
                  const p = pop(local, 8 + i * 4, 13);
                  return <div key={i} style={{ aspectRatio: "1", borderRadius: 16, background: `linear-gradient(140deg, ${a}, ${b})`, transform: `scale(${p})` }} />;
                })}
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <Chip tone="good">4.9★ from 34 reviews</Chip>
                <Chip tone="loom">Tailoring, Aari work</Chip>
              </div>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------- 10. CTA */
export function CTA() {
  const frame = useCurrentFrame();
  const mark = pop(frame, 4, 11);
  const word = progress(frame, 14, 20);
  return (
    <AbsoluteFill>
      <ThreadsBackground strength={1.4} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ transform: `scale(${mark}) rotate(${(1 - mark) * -10}deg)` }}>
            <LogoMark size={150} />
          </div>
          <div style={{ clipPath: `inset(0 ${100 - word * 100}% 0 0)` }}>
            <Wordmark size={140} />
          </div>
        </div>
        <Kinetic text="Someone nearby can help." size={84} start={26} gap={4} />
        <div
          style={{
            ...rise(frame, 52, 16),
            padding: "18px 40px",
            borderRadius: 999,
            background: C.brand,
            color: "#fff",
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 40,
            boxShadow: "0 24px 50px -20px rgba(17,40,166,0.7), inset 0 1px 0 rgba(255,255,255,0.25)",
          }}
        >
          jease.vercel.app
        </div>
        <div style={{ ...rise(frame, 66, 10), fontFamily: sans, fontSize: 26, color: C.muted }}>Built for HACKNOVA 2026</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
