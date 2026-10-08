import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the local browser preview (served from 127.0.0.1) load dev assets.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
