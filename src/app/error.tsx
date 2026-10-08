"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button, LinkButton } from "@/components/ui/Button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">This page hit a snag</h1>
      <p className="text-muted">
        Something went wrong while loading it. Your data is safe. Try again, or head back to your dashboard.
      </p>
      <div className="flex gap-2">
        <Button onClick={reset}>
          <RotateCcw className="size-4" /> Try again
        </Button>
        <LinkButton href="/dashboard" variant="secondary">
          Go to dashboard
        </LinkButton>
      </div>
    </main>
  );
}
