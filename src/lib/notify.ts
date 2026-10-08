import "server-only";
import { after } from "next/server";
import { db } from "@/lib/db";
import { sendPush } from "@/lib/push";

/** Saves an in-app notification and pushes it to the user's devices (after the response is sent). */
export async function notify(userId: string, text: string, link: string) {
  await db.notification.create({ data: { userId, text, link } });
  const push = () => sendPush(userId, { title: "J-Ease", body: text, url: link, tag: link }).catch(() => {});
  try {
    after(push);
  } catch {
    // Outside a request (scripts, seeds): send right away.
    await push();
  }
}
