import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return {};

  // The local browser preview proxies from 127.0.0.1:<random port> to
  // localhost:3000. Allow it to load dev assets and call Server Actions
  // (otherwise the CSRF origin check rejects login and every form).
  // "127.0.0.*" matches "127.0.0.1:<any port>". Development server only.
  return {
    allowedDevOrigins: ["127.0.0.1"],
    experimental: {
      serverActions: { allowedOrigins: ["127.0.0.*"] },
    },
  };
}
