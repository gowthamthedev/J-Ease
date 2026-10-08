import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "J-Ease · Jobs Made Easy",
    short_name: "J-Ease",
    description: "Find people near you in Tamil Nadu who can teach, fix, design or help, matched by skill, distance, free time and trust.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f6f7fb",
    theme_color: "#1128a6",
    categories: ["lifestyle", "productivity", "social"],
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/maskable-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Find help", url: "/search", icons: [{ src: "/pwa-icon/192", sizes: "192x192" }] },
      { name: "Post a request", url: "/requests/new", icons: [{ src: "/pwa-icon/192", sizes: "192x192" }] },
      { name: "Dashboard", url: "/dashboard", icons: [{ src: "/pwa-icon/192", sizes: "192x192" }] },
    ],
  };
}
