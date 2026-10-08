"use client";

import { Play } from "lucide-react";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

const MEDIA_ID = "u076ev0rjz";
const SWATCH = `https://fast.wistia.com/embed/medias/${MEDIA_ID}/swatch`;

/**
 * Hero demo video (Wistia), loaded lazily: the ~440 KB of player scripts only load
 * once the video is on screen and the page has finished loading (or straight away
 * if someone taps play), so they never compete with the first paint. Until then a
 * lightweight poster holds the exact space (no layout shift).
 */
export function HeroWistia() {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || load) return;
    let idle = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      const ric = window.requestIdleCallback;
      if (ric) idle = ric(() => setLoad(true), { timeout: 2500 });
      else timer = setTimeout(() => setLoad(true), 1200);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (document.readyState === "complete") start();
        else window.addEventListener("load", start, { once: true });
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("load", start);
      if (idle) window.cancelIdleCallback?.(idle);
      if (timer) clearTimeout(timer);
    };
  }, [load]);

  return (
    <div ref={ref} className="w-full self-center animate-settle" style={{ animationDelay: "280ms" }}>
      {load ? (
        <>
          <Script src="https://fast.wistia.com/player.js" strategy="lazyOnload" />
          <Script src={`https://fast.wistia.com/embed/${MEDIA_ID}.js`} strategy="lazyOnload" type="module" />
          <wistia-player media-id={MEDIA_ID} aspect="1.7777777777777777" className="hero-wistia" />
        </>
      ) : (
        <button
          type="button"
          onClick={() => setLoad(true)}
          aria-label="Play the J-Ease demo video"
          className="group relative block aspect-video w-full overflow-hidden rounded-[var(--radius-panel)] bg-ink/90"
        >
          {/* Wistia's tiny blurred preview: a few hundred bytes, no scripts. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SWATCH} alt="" aria-hidden className="absolute inset-0 size-full scale-105 object-cover blur-[5px]" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-white/90 text-brand shadow-lg transition-transform duration-200 group-hover:scale-110">
              <Play className="ml-1 size-7 fill-current" aria-hidden />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
