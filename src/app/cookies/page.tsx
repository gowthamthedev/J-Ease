import type { Metadata } from "next";
import { LegalDoc, LegalSection } from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Cookie Policy · J-Ease",
  description: "How J-Ease uses cookies and browser storage.",
};

export default function CookiesPage() {
  return (
    <LegalDoc title="Cookie Policy" updated="8 October 2026">
      <LegalSection title="1. What this covers">
        <p>
          Cookies are small files stored by your browser. J-Ease also uses related browser storage (localStorage /
          sessionStorage) for preferences. This page lists what we use and why.
        </p>
      </LegalSection>

      <LegalSection title="2. Essential cookies">
        <div className="overflow-x-auto rounded-[var(--radius-panel)] border border-line">
          <table className="w-full min-w-[28rem] text-left text-sm">
            <thead className="bg-paper text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Purpose</th>
                <th className="px-3 py-2 font-medium">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="px-3 py-2 font-mono text-xs text-ink">jease_session</td>
                <td className="px-3 py-2 text-muted">Keeps you signed in securely</td>
                <td className="px-3 py-2 text-muted">About 7 days</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-muted">
          These are required for login and account features. The site cannot work properly without them once you
          sign in.
        </p>
      </LegalSection>

      <LegalSection title="3. Preference storage">
        <div className="overflow-x-auto rounded-[var(--radius-panel)] border border-line">
          <table className="w-full min-w-[28rem] text-left text-sm">
            <thead className="bg-paper text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Key</th>
                <th className="px-3 py-2 font-medium">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="px-3 py-2 font-mono text-xs text-ink">jease-theme</td>
                <td className="px-3 py-2 text-muted">Remembers light, dark or system theme</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-mono text-xs text-ink">jease-cookie-consent</td>
                <td className="px-3 py-2 text-muted">Stores your cookie banner choice</td>
              </tr>
            </tbody>
          </table>
        </div>
      </LegalSection>

      <LegalSection title="4. Optional / functional">
        <p>
          If you accept cookies on the banner, we may use preference storage to improve convenience (theme, consent
          memory). We do not run third-party advertising cookies on J-Ease.
        </p>
        <p>
          Push notification subscriptions are separate: they only start if you opt in from the app, and your browser
          will ask permission first.
        </p>
      </LegalSection>

      <LegalSection title="5. Your choices">
        <ul className="list-disc space-y-2 pl-5 text-muted marker:text-loom-500">
          <li>Use Accept or Essential only on the first-visit banner</li>
          <li>Clear site data in your browser settings to reset consent and preferences</li>
          <li>Sign out to end the session cookie on this device</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. More detail">
        <p>
          For the full picture of personal data, read our{" "}
          <a href="/privacy" className="font-medium text-loom-600 hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
