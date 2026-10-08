import { db } from "@/lib/db";
import { imageHeaders } from "@/lib/images";

/** Profile photo. URLs carry ?v=<avatarVersion>, so responses can be cached forever. */
export async function GET(_req: Request, ctx: RouteContext<"/api/avatar/[userId]">) {
  const { userId } = await ctx.params;
  const avatar = await db.avatar.findUnique({ where: { userId } });
  if (!avatar) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(avatar.data), { headers: imageHeaders(avatar.type) });
}
