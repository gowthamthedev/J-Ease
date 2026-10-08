import Link from "next/link";
import { DemoSwitcher } from "@/components/DemoSwitcher";
import { Logo } from "@/components/Logo";
import { NotificationBell } from "@/components/NotificationBell";
import { ProfileMenu } from "@/components/ProfileMenu";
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

const linkClass = "relative rounded-lg px-3 py-2 transition-colors hover:bg-paper hover:text-ink";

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
    <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/75 backdrop-blur-xl backdrop-saturate-150">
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
              {/* Keyed by user so switching demo personas resets the bell and menu. */}
              <NotificationBell key={user.id} initialUnread={unread} />
              <ProfileMenu
                key={`menu-${user.id}`}
                user={{
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  avatarVersion: user.avatarVersion,
                  trustScore: user.trustScore,
                  ratingAvg: user.ratingAvg,
                  ratingCount: user.ratingCount,
                }}
              />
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
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-line/80 px-2 text-sm font-medium text-muted md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={`${linkClass} whitespace-nowrap`}>
            {l.label}
          </Link>
        ))}
        {!user && (
          <Link href="/login" className={`${linkClass} ml-auto whitespace-nowrap sm:hidden`}>
            Log in
          </Link>
        )}
      </nav>

      {user && !user.onboarded && (
        <div className="animate-slide-down border-t border-turmeric-100 bg-turmeric-50 px-4 py-2 text-center text-sm text-turmeric-700">
          Your profile isn&apos;t finished, so you won&apos;t appear in matches yet.{" "}
          <Link href="/onboarding" className="font-semibold underline">
            Finish your profile
          </Link>
        </div>
      )}
    </header>
  );
}
