import "server-only";
import { db } from "@/lib/db";

export async function notify(userId: string, text: string, link: string) {
  await db.notification.create({ data: { userId, text, link } });
}
