"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { runInstallPrompt, setInstallPrompt, type InstallPrompt } from "@/lib/installPrompt";

const DISMISS_KEY = "jease-install-dismissed";

/**
 * Registers the service worker (production only, so dev builds never get cached),
 * keeps the browser's install prompt available to the profile menu, and shows an
 * "Install app" banner a few seconds in: the native prompt on Android/desktop Chrome
 * and Edge, Add-to-Home-Screen instructions on iPhone Safari.
 */
export function PwaSetup() {
  const [banner, setBanner] = useState<"install" | "ios" | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (standalone) return;
    const dismissed = !!localStorage.getItem(DISMISS_KEY);
    const timers: ReturnType<typeof setTimeout>[] = [];

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as InstallPrompt);
      if (!dismissed) timers.push(setTimeout(() => setBanner("install"), 2500));
    };
    const onInstalled = () => {
      setInstallPrompt(null);
      setBanner(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
    if (isIos && !dismissed) timers.push(setTimeout(() => setBanner("ios"), 5000));
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      timers.forEach(clearTimeout);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setBanner(null);
  };

  if (!banner) return null;
  return (
    <div
      role="dialog"
      aria-label="Install J-Ease"
      className="fixed inset-x-3 bottom-3 z-[1100] mx-auto flex max-w-md animate-slide-up items-center gap-3 rounded-[var(--radius-panel)] border border-line bg-surface/95 p-3 shadow-2xl backdrop-blur sm:bottom-5"
    >
      <Image src="/pwa-icon/192" alt="" width={40} height={40} unoptimized className="size-10 rounded-xl" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">Install the J-Ease app</p>
        {banner === "install" ? (
          <p className="text-muted">Open it from your home screen, full-screen, like any app.</p>
        ) : (
          <p className="text-muted">
            Tap <Share className="inline size-3.5 align-[-2px]" aria-label="Share" /> then <b>Add to Home Screen</b>.
          </p>
        )}
      </div>
      {banner === "install" && (
        <Button
          size="sm"
          onClick={async () => {
            await runInstallPrompt();
            dismiss();
          }}
        >
          <Download className="size-4" /> Install
        </Button>
      )}
      <button type="button" onClick={dismiss} aria-label="Not now" className="rounded-full p-1.5 text-muted transition-colors hover:bg-paper hover:text-ink">
        <X className="size-4" />
      </button>
    </div>
  );
}
