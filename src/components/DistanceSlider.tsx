"use client";

import { useEffect, useRef, useState } from "react";

const STOPS = [1, 2, 3, 5, 8, 10, 15, 20, 30, 50, 75, 100];
const SETTLE_MS = 500;

/**
 * Search distance slider: snaps to useful distances, shows the value live while
 * dragging, and re-runs the search once the user lets go (or stops pressing keys).
 */
export function DistanceSlider({ value, name = "km" }: { value: number; name?: string }) {
  const nearest = STOPS.reduce((best, s, i) => (Math.abs(s - value) < Math.abs(STOPS[best] - value) ? i : best), 0);
  const [index, setIndex] = useState(nearest);
  const input = useRef<HTMLInputElement>(null);
  const dragging = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const km = STOPS[index];

  const schedule = (nextKm: number) => {
    clearTimeout(timer.current);
    if (dragging.current) return;
    timer.current = setTimeout(() => {
      if (nextKm !== value) input.current?.form?.requestSubmit();
    }, SETTLE_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm font-medium">
        <label htmlFor="km-slider">Within</label>
        <output htmlFor="km-slider" className="font-semibold tabular-nums text-loom-700">
          {km} km
        </output>
      </div>
      <input type="hidden" name={name} value={km} />
      <input
        ref={input}
        id="km-slider"
        type="range"
        min={0}
        max={STOPS.length - 1}
        step={1}
        value={index}
        aria-valuetext={`${km} kilometres`}
        onChange={(e) => {
          const i = Number(e.target.value);
          setIndex(i);
          schedule(STOPS[i]);
        }}
        onPointerDown={() => {
          dragging.current = true;
          clearTimeout(timer.current);
        }}
        onPointerUp={() => {
          dragging.current = false;
          schedule(km);
        }}
        onPointerCancel={() => (dragging.current = false)}
        className="w-full accent-loom-600"
      />
      <div className="mt-0.5 flex justify-between text-[11px] text-muted" aria-hidden>
        <span>1 km</span>
        <span>15</span>
        <span>50</span>
        <span>100 km</span>
      </div>
    </div>
  );
}
