"use client";

import { Play } from "lucide-react";
import Script from "next/script";
import { useEffect, useState } from "react";

const MEDIA_ID = "u076ev0rjz";
const SWATCH = `https://fast.wistia.com/embed/medias/${MEDIA_ID}/swatch`;
const INTENT_EVENTS = ["pointerdown", "pointermove", "touchstart", "scroll", "keydown"] as const;

/**
 * Hero demo video (Wistia) behind a lightweight facade. The player's ~440 KB of
 * scripts (several seconds of main-thread work on a mid-range phone) load on the
 * visitor's first interaction (move, scroll, tap, key) or a tap on play, never
 * during the initial page load. Poster and player share one fixed 16:9 box, so the
 * swap can't shift the layout.
 */
export function HeroWistia() {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (load) return;
    const go = () => setLoad(true);
    for (const e of INTENT_EVENTS) window.addEventListener(e, go, { once: true, passive: true });
    return () => {
      for (const e of INTENT_EVENTS) window.removeEventListener(e, go);
    };
  }, [load]);

  return (
    <div className="w-full self-center animate-settle" style={{ animationDelay: "280ms" }}>
      <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-panel)] bg-ink/90">
        {/* Wistia's tiny blurred preview: a few hundred bytes, no scripts. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SWATCH} alt="" aria-hidden className="absolute inset-0 size-full scale-105 object-cover blur-[5px]" />
        {load ? (
          <>
            <Script src="https://fast.wistia.com/player.js" strategy="afterInteractive" />
            <Script src={`https://fast.wistia.com/embed/${MEDIA_ID}.js`} strategy="afterInteractive" type="module" />
            <wistia-player media-id={MEDIA_ID} aspect="1.7777777777777777" className="hero-wistia absolute inset-0 size-full" />
          </>
        ) : (
          <button
            type="button"
            onClick={() => setLoad(true)}
            aria-label="Play the J-Ease demo video"
            className="group absolute inset-0 flex items-center justify-center"
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-white/90 text-brand shadow-lg transition-transform duration-200 group-hover:scale-110">
              <Play className="ml-1 size-7 fill-current" aria-hidden />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
