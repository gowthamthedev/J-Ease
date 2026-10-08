import type { ReactNode } from "react";
import { DEMO_PERSONAS } from "@/lib/demo";
import { isDemoMode } from "@/lib/session";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 sm:py-12 md:grid-cols-[1fr_420px]">
      <div className="hidden md:block">
        <p className="font-display text-4xl font-bold leading-tight text-loom-700">
          Your neighbourhood knows more than you think.
        </p>
        <p className="mt-4 max-w-md text-muted">
          Students, retired teachers, electricians, home chefs. J-Ease shows you who nearby can help and why
          they&apos;re a good fit.
        </p>
        <ul className="mt-8 flex flex-col gap-2 text-sm text-muted">
          <li className="flex gap-2">
            <span className="font-semibold text-loom-600">1.</span> Create a profile in a few steps
          </li>
          <li className="flex gap-2">
            <span className="font-semibold text-loom-600">2.</span> Search or post what you need
          </li>
          <li className="flex gap-2">
            <span className="font-semibold text-loom-600">3.</span> Match, chat, get it done
          </li>
        </ul>
      </div>
      <div className="animate-settle rounded-[var(--radius-panel)] border border-line bg-surface p-5 shadow-[0_24px_60px_-30px_rgb(13_31_134/0.4)] sm:p-8">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mb-6 mt-1 text-sm text-muted">{subtitle}</p>
        {children}
        {isDemoMode() && (
          <p className="mt-6 border-t border-dashed border-line pt-4 text-xs text-muted">
            Demo accounts use the password <code className="rounded bg-paper px-1">demo123</code>, for example{" "}
            {DEMO_PERSONAS[0].email}. You can also switch accounts from the yellow menu at the top.
          </p>
        )}
      </div>
    </main>
  );
}
