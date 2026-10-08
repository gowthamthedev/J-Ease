import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

/**
 * Private network ranges (Wi-Fi, LAN, Windows hotspot 192.168.137.x), matched
 * per dot-separated segment, so teammates can use the dev server even if the
 * host laptop's address changes after startup.
 */
const PRIVATE_NETWORKS = ["192.168.*.*", "10.*.*.*", "172.*.*.*"];

const base: NextConfig = {
  // Note: experimental.inlineCss was measured and rejected: it duplicates the CSS in the
  // RSC payload (page HTML 26 KB -> 68 KB gzipped on every visit) for no reliable gain.
  // The service worker must always be re-checked so app updates reach installed users.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return base;

  // Development server only:
  // - 127.0.0.1 is the local browser preview, which proxies from a random port
  //   to localhost:3000, so Server Actions must also accept "127.0.0.*"
  //   ("127.0.0.1:<any port>"), otherwise login and every form are rejected.
  // - Private network ranges let teammates on the same network load dev assets.
  return {
    ...base,
    allowedDevOrigins: ["127.0.0.1", ...PRIVATE_NETWORKS],
    experimental: {
      serverActions: { allowedOrigins: ["127.0.0.*"] },
    },
  };
}
