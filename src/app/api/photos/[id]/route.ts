import { db } from "@/lib/db";
import { imageHeaders } from "@/lib/images";

/** Work photo. Photos are never edited in place (only added/removed), so ids are immutable. */
export async function GET(_req: Request, ctx: RouteContext<"/api/photos/[id]">) {
  const { id } = await ctx.params;
  const photo = await db.workPhoto.findUnique({ where: { id }, select: { data: true, type: true } });
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo.data), { headers: imageHeaders(photo.type) });
}
