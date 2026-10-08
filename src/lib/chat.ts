import "server-only";
import { db } from "@/lib/db";

/** Statuses in which the seeker and the accepted provider can chat. */
export const CHAT_STATUSES = ["ACCEPTED", "AWAITING_CONFIRMATION", "COMPLETED"];

export type ChatMessage = { id: string; body: string; senderId: string; senderName: string; createdAt: string };

/** Returns the request if `userId` may use its chat, otherwise null. */
export async function chatAccess(requestId: string, userId: string) {
  const request = await db.serviceRequest.findUnique({
    where: { id: requestId },
    select: { id: true, title: true, status: true, seekerId: true, providerId: true },
  });
  if (!request || !CHAT_STATUSES.includes(request.status)) return null;
  if (userId !== request.seekerId && userId !== request.providerId) return null;
  return request;
}

export async function listMessages(requestId: string, after?: Date): Promise<ChatMessage[]> {
  const rows = await db.message.findMany({
    where: { requestId, ...(after ? { createdAt: { gt: after } } : {}) },
    include: { sender: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
    take: 200,
  });
  return rows.map((m) => ({
    id: m.id,
    body: m.body,
    senderId: m.senderId,
    senderName: m.sender.name,
    createdAt: m.createdAt.toISOString(),
  }));
}
