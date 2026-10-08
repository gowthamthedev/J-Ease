import { brandIcon } from "@/lib/brandIcon";

const VARIANTS: Record<string, { size: number; maskable?: boolean }> = {
  "192": { size: 192 },
  "512": { size: 512 },
  "maskable-512": { size: 512, maskable: true },
};

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export async function GET(_req: Request, ctx: RouteContext<"/pwa-icon/[variant]">) {
  const { variant } = await ctx.params;
  const spec = VARIANTS[variant];
  if (!spec) return new Response("Not found", { status: 404 });
  return brandIcon(spec.size, { maskable: spec.maskable });
}
