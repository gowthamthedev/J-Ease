import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/actions/auth";
import { DemoSwitcher } from "@/components/DemoSwitcher";
import { Logo } from "@/components/Logo";
import { NotificationBell } from "@/components/NotificationBell";
import { Avatar } from "@/components/ui/Avatar";
import { LinkButton } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { DEMO_PERSONAS } from "@/lib/demo";
import { getCurrentUser, isDemoMode } from "@/lib/session";

async function demoPersonas() {
  const users = await db.user.findMany({
    where: { email: { in: DEMO_PERSONAS.map((p) => p.email) } },
    select: { email: true, name: true },
  });
  return DEMO_PERSONAS.flatMap((p) => {
    const u = users.find((x) => x.email === p.email);
    return u ? [{ email: p.email, name: u.name, role: p.role }] : [];
  });
}

export async function Navbar() {
  const user = await getCurrentUser();
  const [personas, unread] = await Promise.all([
    isDemoMode() ? demoPersonas() : [],
    user ? db.notification.count({ where: { userId: user.id, read: false } }) : 0,
  ]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm font-medium text-muted md:flex">
          <Link href="/search" className="rounded-lg px-3 py-2 hover:bg-paper hover:text-ink">
            Find help
          </Link>
          {user && (
            <>
              <Link href="/requests/new" className="rounded-lg px-3 py-2 hover:bg-paper hover:text-ink">
                Post a request
              </Link>
              <Link href="/dashboard" className="rounded-lg px-3 py-2 hover:bg-paper hover:text-ink">
                Dashboard
              </Link>
            </>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {personas.length > 0 && <DemoSwitcher personas={personas} currentEmail={user?.email} />}
          {user ? (
            <>
              {/* Keyed by user so switching demo personas resets the bell. */}
              <NotificationBell key={user.id} initialUnread={unread} />
              <Link href={`/providers/${user.id}`} className="flex items-center gap-2" title="Your public profile">
                <Avatar name={user.name} size="sm" />
                <span className="hidden text-sm font-medium lg:inline">{user.name.split(" ")[0]}</span>
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-lg p-2 text-muted hover:bg-paper hover:text-ink"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="size-4" />
                </button>
              </form>
            </>
          ) : (
            <>
              <LinkButton href="/login" variant="ghost" size="sm">
                Log in
              </LinkButton>
              <LinkButton href="/signup" size="sm">
                Join J-Ease
              </LinkButton>
            </>
          )}
        </div>
      </div>
      {user && !user.onboarded && (
        <div className="border-t border-turmeric-100 bg-turmeric-50 px-4 py-2 text-center text-sm text-turmeric-700">
          Your profile isn&apos;t finished, so you won&apos;t appear in matches yet.{" "}
          <Link href="/onboarding" className="font-semibold underline">
            Finish your profile
          </Link>
        </div>
      )}
    </header>
  );
}
