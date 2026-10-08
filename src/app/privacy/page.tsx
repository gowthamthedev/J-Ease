import type { Metadata } from "next";
import { LegalDoc, LegalSection } from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Privacy Policy · J-Ease",
  description: "How J-Ease collects, uses and protects your information.",
};

export default function PrivacyPage() {
  return (
    <LegalDoc title="Privacy Policy" updated="8 October 2026">
      <LegalSection title="1. Who we are">
        <p>
          J-Ease (&quot;Jobs Made Easy&quot;) is a neighbourhood skill and service exchange for Tamil Nadu. We help
          people find nearby helpers for teaching, repairs, design and everyday jobs, and we rank matches by skill,
          distance, free time and trust.
        </p>
        <p>
          This policy explains what we collect, why we collect it, and the choices you have. If you have questions,
          contact us through the in-app support options or the email listed on the live site.
        </p>
      </LegalSection>

      <LegalSection title="2. Information you give us">
        <ul className="list-disc space-y-2 pl-5 text-muted marker:text-loom-500">
          <li>
            <span className="text-ink">Account details:</span> name, email, password (stored as a hash, never in
            plain text), and optional profile photo or work photos.
          </li>
          <li>
            <span className="text-ink">Profile:</span> locality, approximate map pin, travel radius, skills, rates,
            availability, bio and verification quiz results.
          </li>
          <li>
            <span className="text-ink">Requests and jobs:</span> titles, descriptions, budgets, timing preferences,
            chat messages on accepted jobs, ratings and endorsements.
          </li>
          <li>
            <span className="text-ink">Optional AI rewrite:</span> if you use &quot;Rewrite with AI&quot;, the draft
            text you submit is sent to our language model provider so we can suggest a clearer title and details.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Information we collect automatically">
        <ul className="list-disc space-y-2 pl-5 text-muted marker:text-loom-500">
          <li>
            <span className="text-ink">Session cookies:</span> to keep you signed in securely after login.
          </li>
          <li>
            <span className="text-ink">Preferences:</span> theme (light / dark / system) and cookie consent
            choice stored in your browser.
          </li>
          <li>
            <span className="text-ink">Approximate location:</span> if you allow GPS or we fall back to network
            location, we snap it to a nearby locality in Tamil Nadu for matching. Other people&apos;s map pins are
            shown at an approximate spot, not exact home coordinates.
          </li>
          <li>
            <span className="text-ink">Device push subscription:</span> only if you turn on notifications, so we
            can deliver invites, replies and messages.
          </li>
          <li>
            <span className="text-ink">Basic technical logs:</span> errors and security events needed to keep the
            service running (for example rate limiting on login or password reset).
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. How we use your information">
        <p>We use your data to:</p>
        <ul className="list-disc space-y-2 pl-5 text-muted marker:text-loom-500">
          <li>Create and secure your account</li>
          <li>Match seekers and helpers with explainable scores</li>
          <li>Run requests, invites, chat, completion and reviews</li>
          <li>Send optional email (password reset) and web push notifications</li>
          <li>Improve safety, prevent abuse and debug issues</li>
          <li>Show demo or showcase profiles clearly marked as sample data</li>
        </ul>
        <p>We do not sell your personal information.</p>
      </LegalSection>

      <LegalSection title="5. Who we share with">
        <p>
          We use trusted processors only as needed to run J-Ease: hosting and database (for example Vercel and Neon),
          email delivery for password resets, the push services built into your browser, and Google Gemini when you
          explicitly use Rewrite with AI. They process data on our instructions, not for their own marketing.
        </p>
        <p>
          We may disclose information if required by law, or to protect users from fraud or serious harm.
        </p>
      </LegalSection>

      <LegalSection title="6. Cookies and similar storage">
        <p>
          Essential cookies keep your session working. Preference storage (theme, cookie consent) stays in your
          browser. See our{" "}
          <a href="/cookies" className="font-medium text-loom-600 hover:underline">
            Cookie Policy
          </a>{" "}
          for the full list and how to change your mind.
        </p>
      </LegalSection>

      <LegalSection title="7. How long we keep data">
        <p>
          We keep account and job history while your account is active so ratings and trust scores stay meaningful.
          Password-reset tokens expire quickly. You may ask us to delete your account and associated personal data,
          subject to records we must keep for safety or legal reasons (for example completed job disputes).
        </p>
      </LegalSection>

      <LegalSection title="8. Your choices">
        <ul className="list-disc space-y-2 pl-5 text-muted marker:text-loom-500">
          <li>Edit or remove profile details, skills and photos anytime</li>
          <li>Turn push notifications off from the bell menu or system settings</li>
          <li>Decline non-essential cookies from the cookie banner</li>
          <li>Request account deletion or a copy of your data by contacting support</li>
        </ul>
      </LegalSection>

      <LegalSection title="9. Children">
        <p>
          J-Ease is aimed at adults and older students who can manage their own local jobs. If you believe a child
          has created an account without appropriate consent, contact us and we will remove it.
        </p>
      </LegalSection>

      <LegalSection title="10. Changes">
        <p>
          We may update this policy as the product grows. The &quot;Last updated&quot; date at the top will change,
          and material updates may be highlighted in the app.
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
