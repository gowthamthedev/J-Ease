"use client";

import { useEffect, useState } from "react";
import { BellOff, BellRing, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";

type State = "loading" | "unsupported" | "ios-install" | "server-off" | "denied" | "off" | "on";

function base64UrlToBytes(value: string) {
  const padded = (value + "=".repeat((4 - (value.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Works out what this device can do right now. */
async function detectState(): Promise<State> {
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    return isIos && !standalone ? "ios-install" : "unsupported";
  }
  const { enabled } = await fetch("/api/push").then((r) => r.json()).catch(() => ({ enabled: false }));
  if (!enabled) return "server-off";
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  return sub && Notification.permission === "granted" ? "on" : "off";
}

async function registration() {
  return (await navigator.serviceWorker.getRegistration("/")) ?? navigator.serviceWorker.register("/sw.js", { scope: "/" });
}

/** "Get notifications on this device" control: subscribes the browser to Web Push. */
export function PushToggle({ compact = false, promptOnly = false }: { compact?: boolean; promptOnly?: boolean }) {
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    void detectState().then((next) => !cancelled && setState(next));
    return () => {
      cancelled = true;
    };
  }, []);

  async function enable() {
    setBusy(true);
    setNote(undefined);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return setState(permission === "denied" ? "denied" : "off");
      const reg = await registration();
      await navigator.serviceWorker.ready;
      const { publicKey } = await fetch("/api/push").then((r) => r.json());
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlToBytes(publicKey) }));
      const res = await fetch("/api/push", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(sub.toJSON()) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Couldn't save the subscription.");
      setState("on");
      await fetch("/api/push/test", { method: "POST" });
      setNote("Done! A test notification is on its way.");
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Couldn't turn on notifications.");
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    try {
      const sub = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/push", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) });
        await sub.unsubscribe();
      }
      setState("off");
      setNote(undefined);
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setBusy(true);
    const res = await fetch("/api/push/test", { method: "POST" }).then((r) => r.json()).catch(() => null);
    setNote(res?.sent ? "Test sent. Check your notifications." : (res?.error ?? "No device received it. Try turning notifications off and on."));
    setBusy(false);
  }

  if (state === "loading" || state === "server-off" || state === "unsupported") {
    return state === "unsupported" && !compact ? <p className="text-xs text-muted">This browser doesn&apos;t support notifications.</p> : null;
  }

  // Dashboard prompt: only while there is something to do, and not after a successful "on" note has gone.
  if (promptOnly && !(state === "off" || state === "ios-install" || note)) return null;

  const wrap = promptOnly
    ? "flex flex-col gap-2 rounded-[var(--radius-panel)] border border-loom-100 bg-loom-50/60 px-4 py-3 text-sm"
    : compact ? "flex flex-col gap-1.5 border-t border-line px-4 py-3 text-xs" : "flex flex-col gap-2 text-sm";
  return (
    <div className={wrap}>
      {state === "ios-install" && (
        <p className="flex gap-2 text-muted">
          <Smartphone className="size-4 shrink-0" /> On iPhone, add J-Ease to your Home Screen (Share → Add to Home Screen), then turn on notifications here.
        </p>
      )}
      {state === "denied" && (
        <p className="flex gap-2 text-muted">
          <BellOff className="size-4 shrink-0" /> Notifications are blocked for this site. Allow them in your browser&apos;s site settings, then reload.
        </p>
      )}
      {state === "off" && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted">Get alerts on this device, even when J-Ease is closed.</span>
          <Button size="sm" onClick={enable} disabled={busy}>
            <BellRing className="size-4" /> {busy ? "Turning on…" : "Turn on"}
          </Button>
        </div>
      )}
      {state === "on" && (
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-medium text-leaf-700">
            <BellRing className="size-4" /> Notifications on for this device
          </span>
          <span className="flex gap-2">
            <button type="button" onClick={test} disabled={busy} className="font-semibold text-loom-600 hover:underline">
              Test
            </button>
            <button type="button" onClick={disable} disabled={busy} className="font-semibold text-muted hover:underline">
              Turn off
            </button>
          </span>
        </div>
      )}
      {note && <p className="text-muted">{note}</p>}
    </div>
  );
}
