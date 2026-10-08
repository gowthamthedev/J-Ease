import "server-only";
import webpush from "web-push";
import { db } from "@/lib/db";

export type PushPayload = { title: string; body: string; url: string; tag?: string };

let configured: boolean | null = null;

/** Push needs VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT (a mailto: or https: contact). */
export function pushConfigured() {
  if (configured !== null) return configured;
  const { VAPID_PUBLIC_KEY: pub, VAPID_PRIVATE_KEY: priv, VAPID_SUBJECT: subject } = process.env;
  configured = !!(pub && priv && subject);
  if (configured) webpush.setVapidDetails(subject!, pub!, priv!);
  return configured;
}

export const vapidPublicKey = () => process.env.VAPID_PUBLIC_KEY ?? "";

/**
 * Sends a push to every device the user enabled. Subscriptions the push service
 * reports as gone (404/410) are removed. Never throws: push is best-effort.
 */
export async function sendPush(userId: string, payload: PushPayload) {
  if (!pushConfigured()) return { sent: 0, removed: 0 };
  const subs = await db.pushSubscription.findMany({ where: { userId } });
  let sent = 0;
  const gone: string[] = [];
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), {
          TTL: 60 * 60 * 24,
          urgency: "high",
          topic: payload.tag?.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || undefined,
        });
        sent++;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) gone.push(s.id);
        else console.error("Push failed:", status ?? (err instanceof Error ? err.message : err));
      }
    }),
  );
  if (gone.length) await db.pushSubscription.deleteMany({ where: { id: { in: gone } } });
  return { sent, removed: gone.length };
}
