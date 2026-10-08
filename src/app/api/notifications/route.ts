import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Log in to see notifications." }, { status: 401 });

  const [unread, items] = await Promise.all([
    db.notification.count({ where: { userId: user.id, read: false } }),
    db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  return NextResponse.json({
    unread,
    items: items.map((n) => ({ id: n.id, text: n.text, link: n.link, read: n.read, createdAt: n.createdAt.toISOString() })),
  });
}

/** Marks notifications as read: `{ ids: [...] }` or `{ all: true }`. */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { ids?: unknown; all?: unknown };
  const ids = Array.isArray(body.ids) ? body.ids.filter((x): x is string => typeof x === "string").slice(0, 50) : [];

  if (body.all === true || ids.length > 0) {
    await db.notification.updateMany({
      where: { userId: user.id, read: false, ...(body.all === true ? {} : { id: { in: ids } }) },
      data: { read: true },
    });
  }
  return NextResponse.json({ ok: true });
}
