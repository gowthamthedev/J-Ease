import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, Montserrat } from "next/font/google";
import Link from "next/link";
import Script from "next/script";
import { CookieConsent } from "@/components/CookieConsent";
import { Navbar } from "@/components/Navbar";
import { Logo } from "@/components/Logo";
import { PwaSetup } from "@/components/PwaSetup";
import { RouteProgress } from "@/components/RouteProgress";
import { Splash } from "@/components/Splash";
import { ThemeSync } from "@/components/ThemeToggle";
import { WovenBackground } from "@/components/WovenBackground";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import { Suspense } from "react";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

// Only used for the "ease" wordmark, to match the brand logo. Not preloaded, so it
// never competes with the body and heading fonts on first paint.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["500", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: "J-Ease · Jobs Made Easy",
  description:
    "Find people near you in Tamil Nadu who can teach, fix, design or help, matched by skill, distance, free time and trust.",
  applicationName: "J-Ease",
  appleWebApp: { capable: true, title: "J-Ease", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1128a6" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0e19" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrument.variable} ${montserrat.variable} h-full antialiased`}
      // The boot script adds theme/splash classes before React hydrates.
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        {/* beforeInteractive injects into <head> and runs before hydration (no FOUC). */}
        <Script id="theme-boot" strategy="beforeInteractive">
          {THEME_BOOT_SCRIPT}
        </Script>
        <Splash />
        <WovenBackground />
        <Suspense fallback={null}>
          <RouteProgress />
        </Suspense>
        <ThemeSync />
        <Navbar />
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="relative bg-brand text-white">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-8">
              <div className="max-w-sm">
                <Logo inverted withTagline />
                <p className="mt-4 text-sm text-white/80">
                  Connecting people across Tamil Nadu who need help with people nearby who can give it.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Product</p>
                  <ul className="mt-3 flex flex-col gap-2 text-sm text-white/85">
                    <li>
                      <Link href="/search" className="transition-colors hover:text-white">
                        Search
                      </Link>
                    </li>
                    <li>
                      <Link href="/requests/new" className="transition-colors hover:text-white">
                        Post a request
                      </Link>
                    </li>
                    <li>
                      <Link href="/dashboard" className="transition-colors hover:text-white">
                        Dashboard
                      </Link>
                    </li>
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Legal</p>
                  <ul className="mt-3 flex flex-col gap-2 text-sm text-white/85">
                    <li>
                      <Link href="/privacy" className="transition-colors hover:text-white">
                        Privacy Policy
                      </Link>
                    </li>
                    <li>
                      <Link href="/terms" className="transition-colors hover:text-white">
                        Terms of Use
                      </Link>
                    </li>
                    <li>
                      <Link href="/cookies" className="transition-colors hover:text-white">
                        Cookie Policy
                      </Link>
                    </li>
                  </ul>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Account</p>
                  <ul className="mt-3 flex flex-col gap-2 text-sm text-white/85">
                    <li>
                      <Link href="/login" className="transition-colors hover:text-white">
                        Log in
                      </Link>
                    </li>
                    <li>
                      <Link href="/signup" className="transition-colors hover:text-white">
                        Sign up
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/60">
              <p>© {new Date().getFullYear()} J-Ease. Jobs Made Easy.</p>
              <p>Service area: Tamil Nadu</p>
            </div>
          </div>
        </footer>
        <CookieConsent />
        <PwaSetup />
      </body>
    </html>
  );
}
