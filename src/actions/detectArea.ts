"use server";

import { isInServiceArea, nearestLocality } from "@/lib/geo";
import { clientIp } from "@/lib/rateLimit";
import { requireActionUser } from "@/lib/session";

export type DetectedArea =
  | { ok: true; locality: string; region: string; source: "ip" }
  | { ok: false; error: string };

type IpWho = {
  success?: boolean;
  latitude?: number;
  longitude?: number;
  message?: string;
};

/**
 * Rough area from the request IP (fallback when GPS is denied).
 * Snaps to the nearest J-Ease locality inside Tamil Nadu.
 */
export async function detectAreaFromIp(): Promise<DetectedArea> {
  try {
    await requireActionUser();
  } catch {
    return { ok: false, error: "Log in first." };
  }

  try {
    const ip = await clientIp();
    const first = Number(ip.split(".")[0]);
    const second = Number(ip.split(".")[1]);
    const privateIp =
      ip === "local" ||
      ip === "::1" ||
      ip.startsWith("127.") ||
      ip.startsWith("10.") ||
      ip.startsWith("192.168.") ||
      (first === 172 && second >= 16 && second <= 31);

    // Empty path → service uses the outbound public IP (works for local demo).
    const url = privateIp ? "https://ipwho.is/" : `https://ipwho.is/${encodeURIComponent(ip)}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return { ok: false, error: "Could not read your network location." };

    const data = (await res.json()) as IpWho;
    if (!data.success || typeof data.latitude !== "number" || typeof data.longitude !== "number") {
      return { ok: false, error: data.message || "Could not read your network location." };
    }

    const point = { lat: data.latitude, lng: data.longitude };
    if (!isInServiceArea(point)) {
      return { ok: false, error: "Your connection looks outside Tamil Nadu. Pick an area from the list." };
    }

    const near = nearestLocality(point);
    return { ok: true, locality: near.name, region: near.region, source: "ip" };
  } catch {
    return { ok: false, error: "Could not read your network location." };
  }
}
