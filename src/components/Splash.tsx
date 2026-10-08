const J_PATH =
  "M35.3 17.8H71.3V58C71.3 72.6 62.6 81.8 49 81.8C40.4 81.8 33.4 77.9 28.9 71.8L36.7 63.3C39.6 67.6 43.6 70.7 49 70.7C55 70.7 58.4 66.4 58.4 57.6V28.9H35.3Z";

/**
 * First-visit loading screen: a blue and a turmeric thread sweep across and weave
 * into the J-Ease mark, the wordmark slides in, then the screen lifts away. CSS
 * only, never blocks clicks, shown once per browser session (see THEME_BOOT_SCRIPT).
 */
export function Splash() {
  return (
    <div className="splash" aria-hidden>
      <div className="splash__stage">
        <svg viewBox="-20 -20 140 140" className="splash__mark">
          <path className="splash__thread splash__thread--loom" d="M-15 30 C 20 5, 55 95, 115 60" />
          <path className="splash__thread splash__thread--turmeric" d="M-15 75 C 25 105, 60 0, 115 35" />
          <rect className="splash__tile" width="100" height="100" rx="21" />
          <path className="splash__j" d={J_PATH} />
        </svg>
        <span className="splash__word">ease</span>
      </div>
    </div>
  );
}
