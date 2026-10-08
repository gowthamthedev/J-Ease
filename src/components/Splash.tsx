const J_PATH =
  "M35.3 17.8H71.3V58C71.3 72.6 62.6 81.8 49 81.8C40.4 81.8 33.4 77.9 28.9 71.8L36.7 63.3C39.6 67.6 43.6 70.7 49 70.7C55 70.7 58.4 66.4 58.4 57.6V28.9H35.3Z";

/**
 * Brand screen on the first page load of a browser session. Timed purely in CSS
 * (about 1 s, no waiting for JavaScript) and drawn over a page that is already
 * rendering underneath, so it never delays the content itself. The boot script in
 * the layout adds `splash-seen` for later loads in the same session.
 */
export function Splash() {
  return (
    <div className="splash" role="status" aria-label="Loading J-Ease">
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
