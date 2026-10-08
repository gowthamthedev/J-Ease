import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, Montserrat } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Logo } from "@/components/Logo";
import { PwaSetup } from "@/components/PwaSetup";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

// Only used for the "ease" wordmark, to match the brand logo.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["500", "700"],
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
  themeColor: "#1128a6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrument.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Navbar />
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="bg-loom-600 text-white">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
            <Logo inverted withTagline />
            <p className="max-w-sm text-sm text-white/80">
              Connecting people across Tamil Nadu who need help with people nearby who can give it. Built for HACKNOVA
              2026.
            </p>
          </div>
        </footer>
        <PwaSetup />
      </body>
    </html>
  );
}
