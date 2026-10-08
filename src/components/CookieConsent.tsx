"use client";

import Link from "next/link";
import { Cookie } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useStorageFlag } from "@/lib/hooks";

const KEY = "jease-cookie-consent";

type Choice = "accepted" | "essential";

export function CookieConsent() {
  // Shown until a choice is saved (never on the server render).
  const needsChoice = useStorageFlag(KEY, false, (v) => !v);
  const [dismissed, setDismissed] = useState(false);
  const visible = needsChoice && !dismissed;

  function save(choice: Choice) {
    try {
      localStorage.setItem(KEY, choice);
    } catch {
      /* private mode: still hide for this visit */
    }
    setDismissed(true);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-describedby="cookie-consent-copy"
      className="fixed inset-x-3 bottom-3 z-[1200] mx-auto w-[calc(100%-1.5rem)] max-w-lg animate-slide-up sm:bottom-5 sm:inset-x-auto sm:right-5 sm:w-full"
    >
      <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface/95 shadow-[0_24px_60px_-20px_rgb(13_20_70/0.45)] backdrop-blur-xl dark:shadow-[0_24px_60px_-16px_rgb(0_0_0/0.75)]">
        <div className="h-1 bg-gradient-to-r from-loom-500 via-brand to-turmeric-500" />
        <div className="flex gap-3 p-4 sm:p-5">
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-loom-50 text-loom-600">
            <Cookie className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold text-ink">We use cookies</p>
            <p id="cookie-consent-copy" className="mt-1 text-sm leading-relaxed text-muted">
              We store a session cookie to keep you signed in, plus small preferences like theme and this choice.
              Read more in our{" "}
              <Link href="/cookies" className="font-medium text-loom-600 underline-offset-2 hover:underline">
                Cookie Policy
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-medium text-loom-600 underline-offset-2 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" size="sm" className="w-full sm:w-auto" onClick={() => save("essential")}>
                Essential only
              </Button>
              <Button type="button" size="sm" className="w-full sm:w-auto" onClick={() => save("accepted")}>
                Accept cookies
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
