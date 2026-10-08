import { z } from "zod";
import { db } from "@/lib/db";
import { pushConfigured, vapidPublicKey } from "@/lib/push";
import { clientIp, hit } from "@/lib/rateLimit";
import { getCurrentUser } from "@/lib/session";

const subscriptionSchema = z.object({
  endpoint: z.url().refine((u) => u.startsWith("https://"), "Push endpoints must use https.").max(1000),
  keys: z.object({ p256dh: z.string().min(20).max(200), auth: z.string().min(8).max(100) }),
});

/** Public VAPID key the browser needs to subscribe. */
export async function GET() {
  return Response.json({ enabled: pushConfigured(), publicKey: pushConfigured() ? vapidPublicKey() : null });
}

/** Saves this device's push subscription for the logged-in user. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Log in first." }, { status: 401 });
  if (hit(`push:${user.id}`, 20, 60 * 60_000) || hit(`push-ip:${await clientIp()}`, 60, 60 * 60_000)) {
    return Response.json({ error: "Too many attempts." }, { status: 429 });
  }
  const parsed = subscriptionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid subscription." }, { status: 400 });
  const { endpoint, keys } = parsed.data;
  const userAgent = (req.headers.get("user-agent") ?? "").slice(0, 200);

  // A device belongs to whoever enabled push on it last.
  await db.pushSubscription.upsert({
    where: { endpoint },
    create: { userId: user.id, endpoint, p256dh: keys.p256dh, auth: keys.auth, userAgent },
    update: { userId: user.id, p256dh: keys.p256dh, auth: keys.auth, userAgent },
  });
  return Response.json({ ok: true });
}

/** Turns push off for this device. */
export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Log in first." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { endpoint?: unknown } | null;
  if (typeof body?.endpoint !== "string") return Response.json({ error: "Missing endpoint." }, { status: 400 });
  await db.pushSubscription.deleteMany({ where: { endpoint: body.endpoint, userId: user.id } });
  return Response.json({ ok: true });
}
