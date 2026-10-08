import { ImageResponse } from "next/og";

const J_PATH = "M35.3 17.8H71.3V58C71.3 72.6 62.6 81.8 49 81.8C40.4 81.8 33.4 77.9 28.9 71.8L36.7 63.3C39.6 67.6 43.6 70.7 49 70.7C55 70.7 58.4 66.4 58.4 57.6V28.9H35.3Z";

/**
 * The J-Ease mark as a PNG. `maskable` adds a safe-zone margin and a full-bleed
 * background so Android can crop it to any shape.
 */
export function brandIcon(size: number, { maskable = false } = {}) {
  const mark = maskable ? size * 0.62 : size;
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: maskable ? "#1128a6" : "transparent" }}>
        <svg width={mark} height={mark} viewBox="0 0 100 100">
          {!maskable && <rect width="100" height="100" rx="21" fill="#1128a6" />}
          <path fill="#ffffff" d={J_PATH} />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
