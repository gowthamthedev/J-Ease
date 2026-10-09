"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { BadgeCheck, Briefcase, ChevronDown, ClipboardList, Download, LayoutDashboard, LogOut, Pencil, Sparkles, Star, UserRound } from "lucide-react";
import { logout } from "@/actions/auth";
import { PushToggle } from "@/components/PushToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { getInstallPrompt, runInstallPrompt, subscribeInstallPrompt } from "@/lib/installPrompt";

type MenuUser = { id: string; name: string; email: string; avatarVersion: number; trustScore: number; ratingAvg: number; ratingCount: number };

const itemClass =
  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink outline-none transition-colors hover:bg-paper focus-visible:bg-paper focus-visible:ring-2 focus-visible:ring-loom-200";

function MiniRing({ score }: { score: number }) {
  const value = Math.max(0, Math.min(100, Math.round(score)));
  const r = 16;
  const c = 2 * Math.PI * r;
  const tone = value >= 75 ? "stroke-leaf-500" : value >= 50 ? "stroke-turmeric-500" : "stroke-loom-400";
  return (
    <span className="relative inline-flex size-11 shrink-0" title={`Trust score ${value}`}>
      <svg viewBox="0 0 40 40" className="-rotate-90" aria-hidden>
        <circle cx="20" cy="20" r={r} fill="none" strokeWidth="4" className="stroke-line" />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          className={cn("ring-draw", tone)}
          style={{ "--full": c } as CSSProperties}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-xs font-bold">{value}</span>
    </span>
  );
}

function Tile({ href, icon, label, i }: { href: string; icon: ReactNode; label: string; i: number }) {
  return (
    <Link
      href={href}
      data-menu-item
      className="menu-in group flex flex-col items-start gap-1.5 rounded-xl border border-line bg-paper/60 p-2.5 text-xs font-medium text-ink outline-none transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-loom-200 hover:bg-loom-50 focus-visible:ring-2 focus-visible:ring-loom-200"
      style={{ "--i": i } as CSSProperties}
    >
      <span className="flex size-7 items-center justify-center rounded-lg bg-surface text-loom-600 shadow-sm transition-transform duration-300 ease-[var(--ease-spring)] group-hover:scale-110">
        {icon}
      </span>
      {label}
    </Link>
  );
}

/** Avatar button in the navbar that opens a compact account panel. */
export function ProfileMenu({ user }: { user: MenuUser }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const installable = useSyncExternalStore(subscribeInstallPrompt, () => !!getInstallPrompt(), () => false);
  const first = user.name.split(" ")[0];

  // Close whenever the page changes.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const items = [...(panel.current?.querySelectorAll<HTMLElement>("[data-menu-item]") ?? [])];
      if (!items.length) return;
      e.preventDefault();
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = e.key === "ArrowDown" ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
      items[next].focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={(e) => {
          setOpen((o) => !o);
          // Opened from the keyboard: move focus into the panel.
          if (!open && e.detail === 0) requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("[data-menu-item]")?.focus());
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Account menu for ${user.name}`}
        className={cn(
          "group flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-paper",
          open && "bg-paper",
        )}
      >
        <span className="rounded-full ring-2 ring-transparent transition-[box-shadow] duration-300 group-hover:ring-loom-200">
          <Avatar name={user.name} userId={user.id} version={user.avatarVersion} size="sm" />
        </span>
        <span className="hidden text-sm font-medium lg:inline">{first}</span>
        <ChevronDown className={cn("size-4 text-muted transition-transform duration-300 ease-[var(--ease-out-soft)]", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="Account"
          className="absolute right-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-[min(20rem,calc(100vw-1.5rem))] origin-top-right animate-pop-in overflow-y-auto overscroll-contain rounded-[var(--radius-panel)] border border-line bg-surface shadow-[0_24px_60px_-20px_rgb(13_20_70/0.35)] dark:shadow-[0_24px_60px_-16px_rgb(0_0_0/0.75)]"
        >
          <div className="flex items-center gap-3 border-b border-line bg-gradient-to-br from-loom-50 to-transparent px-4 py-3.5">
            <Avatar name={user.name} userId={user.id} version={user.avatarVersion} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                <Star className="size-3.5 fill-turmeric-400 text-turmeric-400" aria-hidden />
                {user.ratingCount > 0 ? `${user.ratingAvg.toFixed(1)} from ${user.ratingCount} review${user.ratingCount === 1 ? "" : "s"}` : "No reviews yet"}
              </p>
            </div>
            <MiniRing score={user.trustScore} />
          </div>

          <div className="grid grid-cols-2 gap-2 p-3">
            <Tile i={0} href="/dashboard" label="Dashboard" icon={<LayoutDashboard className="size-4" />} />
            <Tile i={1} href="/dashboard?tab=requests" label="My requests" icon={<ClipboardList className="size-4" />} />
            <Tile i={2} href="/dashboard?tab=jobs" label="Jobs for me" icon={<Briefcase className="size-4" />} />
            <Tile i={3} href="/dashboard?tab=for-you" label="Recommended" icon={<Sparkles className="size-4" />} />
          </div>

          <nav className="flex flex-col px-2 pb-2" aria-label="Profile">
            <Link href={`/providers/${user.id}`} data-menu-item className={cn(itemClass, "menu-in")} style={{ "--i": 4 } as CSSProperties}>
              <UserRound className="size-4 text-muted" /> View my profile
            </Link>
            <Link href="/profile/edit" data-menu-item className={cn(itemClass, "menu-in")} style={{ "--i": 5 } as CSSProperties}>
              <Pencil className="size-4 text-muted" /> Edit profile &amp; photos
            </Link>
            <Link href={`/providers/${user.id}#skills`} data-menu-item className={cn(itemClass, "menu-in")} style={{ "--i": 6 } as CSSProperties}>
              <BadgeCheck className="size-4 text-muted" /> Verify a skill
            </Link>
            {installable && (
              <button type="button" data-menu-item onClick={() => void runInstallPrompt()} className={cn(itemClass, "menu-in")} style={{ "--i": 7 } as CSSProperties}>
                <Download className="size-4 text-muted" /> Install the app
              </button>
            )}
          </nav>

          <div className="space-y-3 border-t border-line px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-muted">Appearance</span>
              <ThemeToggle />
            </div>
          </div>
          <PushToggle compact />

          <form action={logout} className="border-t border-line p-2">
            <button type="submit" data-menu-item className={cn(itemClass, "w-full text-chili-500 hover:bg-chili-50 focus-visible:bg-chili-50")}>
              <LogOut className="size-4" /> Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
