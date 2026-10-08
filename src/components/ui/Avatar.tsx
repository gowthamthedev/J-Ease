import Image from "next/image";
import { cn } from "@/lib/cn";

const swatches = [
  "bg-loom-100 text-loom-700",
  "bg-turmeric-100 text-turmeric-700",
  "bg-leaf-100 text-leaf-700",
  "bg-chili-50 text-chili-500",
  "bg-loom-200 text-loom-800",
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

function swatchFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return swatches[h % swatches.length];
}

const sizes = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-16 text-xl", xl: "size-24 text-3xl" };
const pixels = { sm: 32, md: 40, lg: 64, xl: 96 };

export const avatarUrl = (userId: string, version: number) => `/api/avatar/${userId}?v=${version}`;

/** Profile photo when the user has one (version > 0), otherwise coloured initials. */
export function Avatar({
  name,
  size = "md",
  className,
  userId,
  version = 0,
}: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
  userId?: string;
  version?: number;
}) {
  if (userId && version > 0) {
    return (
      <Image
        src={avatarUrl(userId, version)}
        alt=""
        width={pixels[size]}
        height={pixels[size]}
        unoptimized
        loading={size === "xl" ? "eager" : "lazy"}
        className={cn("shrink-0 rounded-full bg-paper object-cover", sizes[size], className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-display font-semibold",
        swatchFor(name),
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
