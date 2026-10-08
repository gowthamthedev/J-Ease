import { WifiOff } from "lucide-react";
import { RetryButton } from "@/components/RetryButton";

export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-loom-50 text-loom-600">
        <WifiOff className="size-7" />
      </span>
      <h1 className="text-2xl font-bold">You&apos;re offline</h1>
      <p className="text-muted">J-Ease needs an internet connection to show people, requests and messages. Check your connection and try again.</p>
      <RetryButton />
    </main>
  );
}
