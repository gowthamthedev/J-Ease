"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const DISMISS_KEY = "jease-install-dismissed";

/**
 * Registers the service worker (production only, so dev builds never get cached)
 * and offers an "Install app" banner: the native prompt on Android/desktop
 * Chrome and Edge, and Add-to-Home-Screen instructions on iPhone Safari.
 */
export function PwaSetup() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (standalone || localStorage.getItem(DISMISS_KEY)) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
    const timer = isIos ? setTimeout(() => setIosHint(true), 4000) : undefined;
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setPrompt(null);
    setIosHint(false);
  };

  if (!prompt && !iosHint) return null;
  return (
    <div role="dialog" aria-label="Install J-Ease" className="fixed inset-x-3 bottom-3 z-[1100] mx-auto flex max-w-md items-center gap-3 rounded-[var(--radius-panel)] border border-line bg-white p-3 shadow-xl sm:bottom-5">
      <Image src="/pwa-icon/192" alt="" width={40} height={40} unoptimized className="size-10 rounded-xl" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">Install the J-Ease app</p>
        {prompt ? (
          <p className="text-muted">Open it from your home screen, full-screen, like any app.</p>
        ) : (
          <p className="text-muted">
            Tap <Share className="inline size-3.5 align-[-2px]" aria-label="Share" /> then <b>Add to Home Screen</b>.
          </p>
        )}
      </div>
      {prompt && (
        <Button
          size="sm"
          onClick={async () => {
            await prompt.prompt();
            await prompt.userChoice;
            dismiss();
          }}
        >
          <Download className="size-4" /> Install
        </Button>
      )}
      <button type="button" onClick={dismiss} aria-label="Not now" className="rounded-full p-1.5 text-muted hover:bg-paper">
        <X className="size-4" />
      </button>
    </div>
  );
}
