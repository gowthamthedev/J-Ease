import Link from "next/link";
import { cn } from "@/lib/cn";

const J_PATH =
  "M35.3 17.8H71.3V58C71.3 72.6 62.6 81.8 49 81.8C40.4 81.8 33.4 77.9 28.9 71.8L36.7 63.3C39.6 67.6 43.6 70.7 49 70.7C55 70.7 58.4 66.4 58.4 57.6V28.9H35.3Z";

/** The J-Ease app mark: a white J in a rounded brand-blue tile. */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={cn("size-8", className)} aria-hidden>
      <rect width="100" height="100" rx="21" className={inverted ? "fill-white" : "fill-brand"} />
      <path d={J_PATH} className={inverted ? "fill-brand" : "fill-white"} />
    </svg>
  );
}

/** Mark followed by the lowercase "ease" wordmark, as in the brand logo. */
export function Logo({ inverted = false, withTagline = false }: { inverted?: boolean; withTagline?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-1.5">
      {/* Real text (not aria-label) so the link name is "J-Ease home"; the drawn logo is decorative. */}
      <span className="sr-only">J-Ease home</span>
      <LogoMark inverted={inverted} className={withTagline ? "size-12" : "size-8"} />
      <span className="flex flex-col leading-none" aria-hidden>
        <span
          className={cn(
            "font-brand font-bold tracking-tight",
            withTagline ? "text-4xl" : "text-[1.7rem]",
            inverted ? "text-white" : "text-loom-600",
          )}
        >
          ease
        </span>
        {withTagline && (
          <span className={cn("font-brand text-sm font-medium", inverted ? "text-white/90" : "text-loom-600")}>
            Jobs Made Easy.
          </span>
        )}
      </span>
    </Link>
  );
}
