// Generates the original soundtrack for the J-Ease brag video: 120 bpm, D major,
// music and sound effects written as one mix, every cue taken from brag-cues.json.
// Usage: node scripts/make-brag-audio.mjs  -> public/brag-audio.wav
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const cues = JSON.parse(readFileSync(resolve(root, "src/brag-cues.json"), "utf8"));
const SR = 48000;
const DUR = cues.duration / cues.fps;
const N = Math.round(SR * DUR);
const f2s = (frame) => frame / cues.fps; // frame -> seconds
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

const music = { L: new Float32Array(N), R: new Float32Array(N) };
const sfx = new Float32Array(N); // mono bus, sent to reverb
const dry = { L: new Float32Array(N), R: new Float32Array(N) };

let seed = 7;
const noise = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff) - 1;

function add(bus, t0, len, fn, gain = 1, pan = 0) {
  const s0 = Math.max(0, Math.round(t0 * SR));
  const s1 = Math.min(N, s0 + Math.round(len * SR));
  const l = Math.cos(((pan + 1) * Math.PI) / 4), r = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = s0; i < s1; i++) {
    const v = fn((i - s0) / SR) * gain;
    if (bus.L) {
      bus.L[i] += v * l;
      bus.R[i] += v * r;
    } else bus[i] += v;
  }
}

// ---------- Music ----------
const BEAT = 0.5;
const BAR = 2;
const CHORDS = [
  [50, 54, 57, 61], // Dmaj7
  [47, 50, 54, 57], // Bm7
  [43, 47, 50, 54], // Gmaj7
  [45, 49, 52, 54], // A6
];
const ROOTS = [38, 35, 31, 33];
const chordAt = (t) => Math.floor(t / BAR) % 4;
const OUTRO = f2s(cues.outroHit);
const REVEAL = f2s(cues.scenes.reveal);

// Pad: detuned saws through a soft low-pass, one chord per bar, gentle swell.
{
  const lp = [0, 0];
  const phases = new Float64Array(16);
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const outro = t >= OUTRO;
    const notes = outro ? [50, 54, 57, 61, 64] : CHORDS[chordAt(t)];
    let v = 0;
    notes.forEach((m, k) => {
      for (const d of [-0.07, 0.07]) {
        const idx = k * 2 + (d > 0 ? 1 : 0);
        phases[idx] = (phases[idx] + (hz(m) * Math.pow(2, d / 12)) / SR) % 1;
        v += (phases[idx] * 2 - 1) * 0.5;
      }
    });
    const bt = t % BAR;
    const chordEnv = outro ? Math.min(1, (t - OUTRO) / 0.05) * Math.exp(-(t - OUTRO) * 0.9) * 1.6 : Math.min(1, bt / 0.25) * (bt > BAR - 0.08 ? (BAR - bt) / 0.08 : 1);
    const intro = t < REVEAL ? 0.55 : 1;
    const cutoff = 700 + 500 * Math.sin(t * 0.7) + (t > REVEAL ? 400 : 0);
    const a = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
    lp[0] += a * (v - lp[0]);
    lp[1] += a * (lp[0] - lp[1]);
    const out = lp[1] * chordEnv * intro * 0.09;
    music.L[i] += out * (1 + 0.15 * Math.sin(t * 1.3));
    music.R[i] += out * (1 - 0.15 * Math.sin(t * 1.3));
  }
}

// Drums and bass from the reveal until the outro hit.
for (let t = REVEAL; t < OUTRO - 0.01; t += BEAT) {
  const beatInBar = Math.round((t % BAR) / BEAT);
  // Kick: pitch-swept sine.
  add(music, t, 0.45, (x) => Math.sin(2 * Math.PI * (45 * x + (75 / 18) * (1 - Math.exp(-18 * x)))) * Math.exp(-x * 9), 0.55);
  // Sub bass on the chord root, ducked under the kick.
  const root = hz(ROOTS[chordAt(t + 0.01)]);
  add(music, t + 0.06, BEAT - 0.08, (x) => Math.tanh(Math.sin(2 * Math.PI * root * x) * 1.6) * Math.min(1, x / 0.03) * Math.exp(-x * 2.5), 0.22);
  // Offbeat hats from the explain scene.
  if (t >= f2s(cues.scenes.explain) - 0.01) {
    let hp = 0;
    add(music, t + BEAT / 2, 0.06, (x) => {
      const n = noise();
      const h = n - hp;
      hp = n;
      return h * Math.exp(-x * 70);
    }, 0.05, 0.25);
  }
  // Soft claps on 2 and 4 from the flow scene.
  if (t >= f2s(cues.scenes.flow) - 0.01 && (beatInBar === 1 || beatInBar === 3)) {
    add(music, t, 0.2, (x) => noise() * (Math.exp(-x * 30) + 0.6 * Math.exp(-Math.max(0, x - 0.012) * 28) * (x > 0.012 ? 1 : 0)) * 0.5, 0.11, -0.2);
  }
}

// ---------- Sound effects (same key, sent to reverb) ----------
const bell = (midi, len = 0.5) => (x) => (Math.sin(2 * Math.PI * hz(midi) * x) + 0.35 * Math.sin(4 * Math.PI * hz(midi) * x)) * Math.min(1, x / 0.004) * Math.exp(-x * (4 / len));
const tick = (x) => noise() * Math.exp(-x * 400) * 0.6 + Math.sin(2 * Math.PI * 2400 * x) * Math.exp(-x * 300) * 0.3;

cues.typing.forEach((f, i) => add(sfx, f2s(f), 0.05, tick, 0.32 + (i % 2) * 0.05));
add(sfx, f2s(cues.resolve), 0.4, bell(81, 0.3), 0.16);
cues.cards.forEach((f, i) => add(sfx, f2s(f), 0.3, (x) => Math.sin(2 * Math.PI * hz([74, 78, 81][i]) * x * (1 + 0.05 * Math.exp(-x * 30))) * Math.exp(-x * 14), 0.2));

// Riser into the reveal: filtered noise opening up plus a rising tone.
{
  const [a, b] = cues.riser.map(f2s);
  let lpv = 0;
  add(sfx, a, b - a, (x) => {
    const p = x / (b - a);
    const c = 300 + 6000 * p * p;
    const k = 1 - Math.exp((-2 * Math.PI * c) / SR);
    lpv += k * (noise() - lpv);
    return (lpv * 0.9 + Math.sin(2 * Math.PI * (220 + 440 * p * p) * x) * 0.15) * p * p;
  }, 0.35);
}
// Logo hit: low boom + airy swoosh.
add(dry, f2s(cues.logoHit), 1.4, (x) => Math.sin(2 * Math.PI * (55 + 30 * Math.exp(-x * 12)) * x) * Math.exp(-x * 3.2), 0.5);
add(sfx, f2s(cues.logoHit) - 0.12, 0.6, (x) => noise() * Math.sin(Math.PI * Math.min(1, x / 0.6)) * 0.5, 0.25);
add(sfx, f2s(cues.logoHit), 1.2, bell(62, 1.4), 0.12);

add(sfx, f2s(cues.explainCard), 0.3, bell(74, 0.3), 0.12);
// Strands: a rising arpeggio in D major as each factor lands.
const ARP = [74, 78, 81, 85, 88, 90];
cues.strands.forEach((f, i) => add(sfx, f2s(f), 0.7, bell(ARP[i], 0.6), 0.14, i % 2 ? 0.3 : -0.3));

add(sfx, f2s(cues.notification), 0.5, bell(81, 0.4), 0.2);
add(sfx, f2s(cues.notification) + 0.11, 0.7, bell(86, 0.6), 0.2);
add(sfx, f2s(cues.tap), 0.06, tick, 0.45);
add(sfx, f2s(cues.accepted), 0.6, bell(86, 0.5), 0.14);
add(sfx, f2s(cues.accepted) + 0.08, 0.7, bell(93, 0.5), 0.1);
cues.bubbles.forEach((f, i) => add(sfx, f2s(f), 0.3, bell(i ? 81 : 88, 0.2), 0.12, i ? 0.3 : -0.3));

for (let f = cues.counters[0]; f < cues.counters[1]; f += 3) add(sfx, f2s(f), 0.03, tick, 0.12);

// Outro: boom, airy hit, and the chord rings out in the pad.
add(dry, OUTRO, 2.2, (x) => Math.sin(2 * Math.PI * (48 + 34 * Math.exp(-x * 10)) * x) * Math.exp(-x * 2.2), 0.55);
add(sfx, OUTRO - 0.1, 0.8, (x) => noise() * Math.sin(Math.PI * Math.min(1, x / 0.8)) * 0.4, 0.2);
add(sfx, OUTRO, 2.2, bell(74, 2.5), 0.12);
add(sfx, OUTRO, 2.2, bell(81, 2.5), 0.08);

// ---------- Reverb (small Schroeder room) on the effects ----------
function reverb(input) {
  const combs = [1687, 1601, 2053, 2251].map((d) => ({ buf: new Float32Array(d), i: 0, lp: 0 }));
  const aps = [347, 113].map((d) => ({ buf: new Float32Array(d), i: 0 }));
  const out = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    let s = 0;
    for (const c of combs) {
      const y = c.buf[c.i];
      c.lp = y * 0.6 + c.lp * 0.4;
      c.buf[c.i] = input[n] + c.lp * 0.74;
      c.i = (c.i + 1) % c.buf.length;
      s += y;
    }
    for (const a of aps) {
      const y = a.buf[a.i];
      const v = s + y * 0.5;
      a.buf[a.i] = v;
      a.i = (a.i + 1) % a.buf.length;
      s = y - v * 0.5;
    }
    out[n] = s * 0.25;
  }
  return out;
}
const wet = reverb(sfx);

// ---------- Mix and master ----------
const L = new Float32Array(N), R = new Float32Array(N);
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fadeIn = Math.min(1, t / 0.05);
  const fadeOut = Math.min(1, (DUR - t) / 0.6);
  const l = (music.L[i] + dry.L[i] + sfx[i] * 0.9 + wet[i] * 0.55) * fadeIn * fadeOut;
  const r = (music.R[i] + dry.R[i] + sfx[i] * 0.9 + wet[i] * 0.45) * fadeIn * fadeOut;
  L[i] = Math.tanh(l * 1.3) / 1.3;
  R[i] = Math.tanh(r * 1.3) / 1.3;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.89 / peak;

// ---------- 16-bit stereo WAV ----------
const data = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), i * 4);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), i * 4 + 2);
}
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(data.length, 40);
writeFileSync(resolve(root, "public/brag-audio.wav"), Buffer.concat([header, data]));
console.log(`public/brag-audio.wav  ${DUR}s  peak normalised x${norm.toFixed(2)}`);
