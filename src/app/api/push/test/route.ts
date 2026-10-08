import { sendPush } from "@/lib/push";
import { hit } from "@/lib/rateLimit";
import { getCurrentUser } from "@/lib/session";

/** Sends a test notification to the logged-in user's devices. */
export async function POST() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Log in first." }, { status: 401 });
  if (hit(`push-test:${user.id}`, 5, 60 * 60_000)) return Response.json({ error: "Too many test notifications." }, { status: 429 });
  const result = await sendPush(user.id, {
    title: "J-Ease notifications are on",
    body: `Hi ${user.name.split(" ")[0]}! You'll get invites, replies and messages here, even when the app is closed.`,
    url: "/dashboard",
    tag: "test",
  });
  return Response.json(result);
}
