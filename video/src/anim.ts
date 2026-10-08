import { Easing, interpolate, spring } from "remotion";
import { FPS } from "./theme";

/** Decisive UI ease-out, matching the app's --ease-out-soft. */
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.4, 0, 1, 1);

/** 0→1 over [start, start+dur] frames with ease-out, clamped. */
export function progress(frame: number, start: number, dur: number, easing = easeOut) {
  return interpolate(frame, [start, start + dur], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
}

/** A gentle spring (little overshoot) starting at `delay` frames. */
export function pop(frame: number, delay = 0, damping = 14, mass = 0.6) {
  return spring({ frame: frame - delay, fps: FPS, config: { damping, mass, stiffness: 140 } });
}

/** Fade + rise entrance; returns style. */
export function rise(frame: number, start: number, distance = 28, dur = 22) {
  const p = progress(frame, start, dur);
  return { opacity: p, transform: `translateY(${(1 - p) * distance}px)` };
}

/** Fade-out at the end of a scene. */
export function exitFade(frame: number, end: number, dur = 12) {
  return 1 - progress(frame, end - dur, dur, easeIn);
}

export const sec = (s: number) => Math.round(s * FPS);
