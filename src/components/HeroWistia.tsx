"use client";

import Script from "next/script";

const MEDIA_ID = "u076ev0rjz";

/**
 * Hero demo video (Wistia). Scripts load after hydration; the swatch CSS holds
 * layout while the custom element upgrades.
 */
export function HeroWistia() {
  return (
    <div className="w-full self-center animate-settle" style={{ animationDelay: "280ms" }}>
      <Script src="https://fast.wistia.com/player.js" strategy="afterInteractive" />
      <Script src={`https://fast.wistia.com/embed/${MEDIA_ID}.js`} strategy="afterInteractive" type="module" />
      <wistia-player media-id={MEDIA_ID} aspect="1.7777777777777777" className="hero-wistia" />
    </div>
  );
}
