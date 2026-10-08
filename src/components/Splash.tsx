"use client";

import { useEffect, useState } from "react";

const J_PATH =
  "M35.3 17.8H71.3V58C71.3 72.6 62.6 81.8 49 81.8C40.4 81.8 33.4 77.9 28.9 71.8L36.7 63.3C39.6 67.6 43.6 70.7 49 70.7C55 70.7 58.4 66.4 58.4 57.6V28.9H35.3Z";

/** Full hold before the reveal fade starts. Every hard reload gets this. */
const HOLD_MS = 2000;
const FADE_MS = 850;

/**
 * Cold-start brand screen on every full page load: hold 2s, then fade out while
 * the site fades in. Soft client navigations do not remount this (layout stays).
 */
export function Splash() {
  const [phase, setPhase] = useState<"show" | "out" | "gone">("show");

  useEffect(() => {
    // Drop the old "once per tab" flag so reloads always get the full splash.
    try {
      sessionStorage.removeItem("jease-splash");
    } catch {
      /* ignore */
    }
    document.documentElement.classList.remove("splash-seen", "app-ready");

    const hold = setTimeout(() => {
      setPhase("out");
      document.documentElement.classList.add("app-ready");
    }, HOLD_MS);

    const done = setTimeout(() => {
      document.documentElement.classList.add("splash-seen");
      setPhase("gone");
    }, HOLD_MS + FADE_MS);

    return () => {
      clearTimeout(hold);
      clearTimeout(done);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      className={`splash${phase === "out" ? " splash--out" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Loading J-Ease"
    >
      <div className="splash__stage">
        <div className="splash__brand">
          <svg viewBox="0 0 100 100" className="splash__mark" aria-hidden>
            <rect width="100" height="100" rx="21" className="splash__tile" />
            <path d={J_PATH} className="splash__j" />
          </svg>
          <span className="splash__word">ease</span>
        </div>
        <div className="splash__bar" aria-hidden>
          <span className="splash__bar-fill" />
        </div>
      </div>
    </div>
  );
}
