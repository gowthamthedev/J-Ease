import "server-only";
import { headers } from "next/headers";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/**
 * Small in-memory fixed-window limiter (one server process, so this is enough).
 * Returns seconds to wait if `key` has used up `limit` hits in `windowMs`, else 0.
 */
export function hit(key: string, limit: number, windowMs: number): number {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return 0;
  }
  bucket.count++;
  return bucket.count > limit ? Math.ceil((bucket.resetAt - now) / 1000) : 0;
}

export function isLimited(key: string, limit: number): number {
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= Date.now()) return 0;
  return bucket.count >= limit ? Math.ceil((bucket.resetAt - Date.now()) / 1000) : 0;
}

export function clear(key: string) {
  buckets.delete(key);
}

/** Best-effort client address (Cloudflare sets cf-connecting-ip on tunnelled requests). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

export function waitMessage(seconds: number) {
  const minutes = Math.ceil(seconds / 60);
  return `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}
