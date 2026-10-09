"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Bell } from "lucide-react";
import { PushToggle } from "@/components/PushToggle";
import { cn } from "@/lib/cn";

type Item = { id: string; text: string; link: string; read: boolean; createdAt: string };

const POLL_MS = 5000;

export function NotificationBell({ initialUnread }: { initialUnread: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(initialUnread);
  const [items, setItems] = useState<Item[] | null>(null);
  const lastUnread = useRef(initialUnread);
  const rootRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { unread: number; items: Item[] };
      setItems(data.items);
      setUnread(data.unread);
      // Something new happened (invite, accept, message…): refresh the page's server data.
      if (data.unread > lastUnread.current) router.refresh();
      lastUnread.current = data.unread;
    } catch {
      // Ignore transient network errors; the next poll retries.
    }
  }, [router]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) void load();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  // A push arrived while the app is open: update the bell now instead of waiting for the next poll.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (e: MessageEvent) => e.data?.type === "jease-push" && void load();
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function markRead(body: { ids?: string[]; all?: boolean }) {
    await fetch("/api/notifications", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  }

  async function openItem(item: Item) {
    setOpen(false);
    if (!item.read) {
      setUnread((u) => Math.max(0, u - 1));
      lastUnread.current = Math.max(0, lastUnread.current - 1);
      await markRead({ ids: [item.id] });
    }
    router.push(item.link);
  }

  async function markAll() {
    setUnread(0);
    lastUnread.current = 0;
    setItems((list) => list?.map((i) => ({ ...i, read: true })) ?? null);
    await markRead({ all: true });
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          void load();
        }}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open}
        className="relative rounded-lg p-2 text-muted hover:bg-paper hover:text-ink"
      >
        <Bell className={cn("size-5 transition-transform", unread > 0 && "origin-top animate-[bell-ring_900ms_var(--ease-out-soft)_1]")} key={`bell-${unread}`} />
        {unread > 0 && (
          <span key={unread} className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 animate-badge-pop items-center justify-center rounded-full bg-chili-500 px-1 text-[10px] font-bold text-white ring-2 ring-surface">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        // Phones: a full-width panel just under the top bar (the bell isn't at the screen edge, so a
        // right-aligned dropdown would run off the left side). Larger screens: a dropdown under the bell.
        <div className="fixed inset-x-3 top-[4.5rem] z-50 origin-top animate-pop-in overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface shadow-[0_24px_60px_-20px_rgb(13_20_70/0.35)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 sm:origin-top-right dark:shadow-[0_24px_60px_-16px_rgb(0_0_0/0.75)]">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={markAll} className="text-xs font-semibold text-loom-600 hover:underline">
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-[min(24rem,60vh)] overflow-y-auto overscroll-contain">
            {items === null && <li className="px-4 py-6 text-center text-sm text-muted">Loading…</li>}
            {items?.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-muted">
                Nothing yet. Invites, replies and messages show up here.
              </li>
            )}
            {items?.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => openItem(n)}
                  className={cn(
                    "flex w-full gap-2 border-b border-line px-4 py-3 text-left text-sm last:border-0 hover:bg-paper",
                    !n.read && "bg-loom-50/60",
                  )}
                >
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brand")} />
                  <span className="min-w-0">
                    <span className={cn("block", !n.read && "font-medium")}>{n.text}</span>
                    <span className="text-xs text-muted">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <PushToggle compact />
        </div>
      )}
    </div>
  );
}
