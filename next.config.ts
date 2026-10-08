import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

/** This machine's IPv4 addresses, so teammates on the same network can open the dev server. */
function lanAddresses(): string[] {
  return Object.values(networkInterfaces())
    .flat()
    .filter((i) => i && i.family === "IPv4" && !i.internal)
    .map((i) => i!.address);
}

export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return {};

  // Development server only:
  // - 127.0.0.1 is the local browser preview, which proxies from a random port
  //   to localhost:3000, so Server Actions must also accept "127.0.0.*"
  //   ("127.0.0.1:<any port>"), otherwise login and every form are rejected.
  // - LAN addresses let teammates on the same Wi-Fi load dev assets.
  return {
    allowedDevOrigins: ["127.0.0.1", ...lanAddresses()],
    experimental: {
      serverActions: { allowedOrigins: ["127.0.0.*"] },
    },
  };
}
