import Link from "next/link";
import type { ReactNode } from "react";

export function LegalDoc({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm font-medium text-loom-600">
        <Link href="/" className="hover:underline">
          J-Ease
        </Link>
        <span className="mx-2 text-muted">/</span>
        Legal
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-ink">{title}</h1>
      <p className="mt-2 text-sm text-muted">Last updated {updated}</p>
      <div className="legal-prose mt-10 flex flex-col gap-8 text-[15px] leading-relaxed text-ink/90">{children}</div>
      <nav className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-6 text-sm">
        <Link href="/privacy" className="font-medium text-loom-600 hover:underline">
          Privacy Policy
        </Link>
        <Link href="/terms" className="font-medium text-loom-600 hover:underline">
          Terms of Use
        </Link>
        <Link href="/cookies" className="font-medium text-loom-600 hover:underline">
          Cookie Policy
        </Link>
        <Link href="/" className="text-muted hover:text-ink hover:underline">
          Back home
        </Link>
      </nav>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}
