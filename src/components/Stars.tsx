import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn("size-3.5", i <= Math.round(rating) ? "fill-turmeric-500 text-turmeric-500" : "text-line")}
          aria-hidden
        />
      ))}
    </span>
  );
}

/** "4.8★ (21)" style summary, or a newcomer note when there are no reviews. */
export function RatingSummary({ avg, count }: { avg: number; count: number }) {
  if (count === 0) return <span className="text-sm text-muted">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="size-4 fill-turmeric-500 text-turmeric-500" aria-hidden />
      <span className="font-semibold">{avg.toFixed(1)}</span>
      <span className="text-muted">
        ({count} review{count === 1 ? "" : "s"})
      </span>
    </span>
  );
}
