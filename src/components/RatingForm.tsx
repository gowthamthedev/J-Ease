"use client";

import { useActionState, useState } from "react";
import { Star, TrendingUp } from "lucide-react";
import { submitReview } from "@/actions/reviews";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { REVIEW_TAGS } from "@/lib/constants";

const STAR_WORDS = ["", "Poor", "Below expectations", "Okay", "Good", "Excellent"];

export function RatingForm({ requestId, revieweeName, asSeeker }: { requestId: string; revieweeName: string; asSeeker: boolean }) {
  const [state, action, pending] = useActionState(submitReview, undefined);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const firstName = revieweeName.split(" ")[0];

  if (state?.ok) {
    const delta = (state.trustAfter ?? 0) - (state.trustBefore ?? 0);
    return (
      <div className="rounded-[var(--radius-field)] bg-leaf-50 p-4 text-leaf-700">
        <p className="font-semibold">Thanks, your review is posted.</p>
        {asSeeker && state.trustAfter !== undefined && (
          <p className="mt-1 flex items-center gap-1.5 text-sm">
            <TrendingUp className="size-4" />
            {firstName}&apos;s trust score: {state.trustBefore?.toFixed(1)} → {state.trustAfter.toFixed(1)} (
            {delta >= 0 ? "+" : ""}
            {delta.toFixed(1)})
          </p>
        )}
      </div>
    );
  }

  const shown = hover || rating;
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="requestId" value={requestId} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">How was it working with {firstName}?</legend>
        <div className="flex items-center gap-3">
          <div className="flex" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer p-0.5" onMouseEnter={() => setHover(n)}>
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                  className="sr-only"
                />
                <Star
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  className={cn("size-8 transition-colors", n <= shown ? "fill-turmeric-500 text-turmeric-500" : "text-line")}
                />
              </label>
            ))}
          </div>
          <span className="text-sm text-muted">{STAR_WORDS[shown]}</span>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">What stood out? (optional)</legend>
        <div className="flex flex-wrap gap-2">
          {REVIEW_TAGS.map((t) => (
            <label key={t} className="cursor-pointer">
              <input type="checkbox" name="tags" value={t} className="peer sr-only" />
              <span className="inline-block rounded-full border border-line px-3 py-1 text-sm text-muted peer-checked:border-loom-600 peer-checked:bg-loom-50 peer-checked:text-loom-700 peer-focus-visible:ring-2 peer-focus-visible:ring-loom-400">
                {t}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Textarea name="comment" maxLength={400} placeholder={`A sentence or two for others thinking of working with ${firstName}.`} />

      {state?.error && (
        <p role="alert" className="rounded-[var(--radius-field)] bg-chili-50 px-3 py-2 text-sm text-chili-500">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending || rating === 0} className="self-start">
        {pending ? "Posting…" : "Post review"}
      </Button>
    </form>
  );
}
