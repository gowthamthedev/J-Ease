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

const linkClass = "rounded-lg px-3 py-2 hover:bg-paper hover:text-ink";

export async function Navbar() {
  const user = await getCurrentUser();
  const [personas, unread] = await Promise.all([
    isDemoMode() ? demoPersonas() : [],
    user ? db.notification.count({ where: { userId: user.id, read: false } }) : 0,
  ]);

  const links = [
    { href: "/search", label: "Find help" },
    ...(user
      ? [
          { href: "/requests/new", label: "Post a request" },
          { href: "/dashboard", label: "Dashboard" },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm font-medium text-muted md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
          {personas.length > 0 && <DemoSwitcher personas={personas} currentEmail={user?.email} />}
          {user ? (
            <>
              {/* Keyed by user so switching demo personas resets the bell. */}
              <NotificationBell key={user.id} initialUnread={unread} />
              <Link href={`/providers/${user.id}`} className="flex shrink-0 items-center gap-2" title="Your public profile">
                <Avatar name={user.name} userId={user.id} version={user.avatarVersion} size="sm" />
                <span className="hidden text-sm font-medium lg:inline">{user.name.split(" ")[0]}</span>
              </Link>
              <form action={logout} className="hidden sm:block">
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
              <LinkButton href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
                Log in
              </LinkButton>
              <LinkButton href="/signup" size="sm">
                Join
              </LinkButton>
            </>
          )}
        </div>
      </div>

      {/* Small screens: the main links move to a second row. */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-line px-2 text-sm font-medium text-muted md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={`${linkClass} whitespace-nowrap`}>
            {l.label}
          </Link>
        ))}
        {user ? (
          <form action={logout} className="ml-auto sm:hidden">
            <button type="submit" className={`${linkClass} whitespace-nowrap`}>
              Log out
            </button>
          </form>
        ) : (
          <Link href="/login" className={`${linkClass} ml-auto whitespace-nowrap sm:hidden`}>
            Log in
          </Link>
        )}
      </nav>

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
