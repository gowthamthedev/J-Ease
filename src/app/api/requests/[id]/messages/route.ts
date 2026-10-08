import { NextResponse, type NextRequest } from "next/server";
import { chatAccess, listMessages } from "@/lib/chat";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { firstIssue, messageSchema } from "@/lib/validators";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/requests/[id]/messages">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Log in to see messages." }, { status: 401 });
  if (!(await chatAccess(id, user.id))) return NextResponse.json({ error: "Chat isn't available here." }, { status: 403 });

  const afterParam = req.nextUrl.searchParams.get("after");
  const after = afterParam ? new Date(afterParam) : undefined;
  const messages = await listMessages(id, after && !Number.isNaN(after.getTime()) ? after : undefined);
  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest, ctx: RouteContext<"/api/requests/[id]/messages">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Log in to send messages." }, { status: 401 });
  const request = await chatAccess(id, user.id);
  if (!request) return NextResponse.json({ error: "Chat isn't available here." }, { status: 403 });

  const parsed = messageSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });

  const message = await db.message.create({
    data: { requestId: id, senderId: user.id, body: parsed.data.body },
  });

  // One unread "new message" notification per conversation is enough.
  const recipientId = user.id === request.seekerId ? request.providerId! : request.seekerId;
  const link = `/requests/${id}#chat`;
  const pending = await db.notification.findFirst({ where: { userId: recipientId, link, read: false } });
  if (!pending) {
    await db.notification.create({
      data: { userId: recipientId, link, text: `New message from ${user.name.split(" ")[0]} about “${request.title}”` },
    });
  }

  return NextResponse.json({
    message: {
      id: message.id,
      body: message.body,
      senderId: user.id,
      senderName: user.name,
      createdAt: message.createdAt.toISOString(),
    },
  });
}
