import type { Metadata } from "next";
import { LegalDoc, LegalSection } from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Terms of Use · J-Ease",
  description: "Rules for using J-Ease to request and offer local help in Tamil Nadu.",
};

export default function TermsPage() {
  return (
    <LegalDoc title="Terms of Use" updated="8 October 2026">
      <LegalSection title="1. Agreement">
        <p>
          By creating an account or using J-Ease, you agree to these Terms and our Privacy Policy. If you do not
          agree, do not use the service.
        </p>
        <p>
          J-Ease is a platform that connects people who need help with people nearby who can help. We are not the
          employer, contractor or guarantor of any job arranged through the app.
        </p>
      </LegalSection>

      <LegalSection title="2. Eligibility">
        <p>
          You must be able to enter a binding agreement under the laws that apply to you. You are responsible for
          keeping your login details private and for activity under your account.
        </p>
      </LegalSection>

      <LegalSection title="3. Accounts and profiles">
        <ul className="list-disc space-y-2 pl-5 text-muted marker:text-loom-500">
          <li>Provide accurate information about your skills, rates, location and availability</li>
          <li>Do not impersonate another person or use showcase/demo profiles as if they were yours</li>
          <li>Photos must be appropriate and must not infringe someone else&apos;s rights</li>
          <li>Skill quizzes and endorsements are trust signals, not professional licences</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Requests, matching and jobs">
        <p>
          Match scores are explanatory rankings based on skill fit, distance, free time, trust, verification and
          price. They are guidance, not a guarantee that a helper will accept or that work will meet a professional
          standard.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-muted marker:text-loom-500">
          <li>Seekers may invite a limited number of helpers per request</li>
          <li>Helpers may offer help on open requests they can actually do</li>
          <li>Chat is private to the people on an accepted job</li>
          <li>Mark work done and confirm completion honestly</li>
          <li>Reviews and tags must be fair and based on that job</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Payments">
        <p>
          Unless we say otherwise, payment is arranged directly between seeker and helper. Budgets on requests are
          preferences for matching, not invoices from J-Ease. You are responsible for agreeing price, timing and
          scope before work starts.
        </p>
      </LegalSection>

      <LegalSection title="6. Safety">
        <p>
          Meet in public or familiar places when that makes sense. For home visits, tell someone you trust. Report
          harassment, fraud or unsafe behaviour. We may suspend accounts that put others at risk.
        </p>
        <p>
          J-Ease does not conduct background checks on every user. Verification badges reflect quiz and endorsement
          activity on the platform, not government certification.
        </p>
      </LegalSection>

      <LegalSection title="7. Acceptable use">
        <p>You agree not to:</p>
        <ul className="list-disc space-y-2 pl-5 text-muted marker:text-loom-500">
          <li>Scrape, spam or abuse rate limits</li>
          <li>Post illegal, discriminatory or deceptive content</li>
          <li>Circumvent security or access another user&apos;s account</li>
          <li>Use AI rewrite or other tools to invent false job details</li>
          <li>Misuse push notifications or mass-message people</li>
        </ul>
      </LegalSection>

      <LegalSection title="8. Intellectual property">
        <p>
          J-Ease branding, UI and original content belong to the project. You keep rights to content you upload, and
          you grant us a licence to host and display it as needed to run the service.
        </p>
      </LegalSection>

      <LegalSection title="9. Disclaimers">
        <p>
          The service is provided &quot;as is&quot;. Matching, maps, availability and AI suggestions may contain
          errors. To the fullest extent allowed by law, we are not liable for disputes, injury, property damage or
          lost earnings arising from jobs arranged between users.
        </p>
      </LegalSection>

      <LegalSection title="10. Suspension and termination">
        <p>
          We may suspend or close accounts that break these Terms. You may stop using J-Ease anytime and request
          account deletion as described in the Privacy Policy.
        </p>
      </LegalSection>

      <LegalSection title="11. Hackathon and demo context">
        <p>
          J-Ease was built for HACKNOVA 2026 (problem HN-WEB-02). Demo and showcase accounts may appear for
          presentation. Live production use still follows these Terms for real users.
        </p>
      </LegalSection>

      <LegalSection title="12. Changes">
        <p>
          We may update these Terms. Continued use after an update means you accept the revised Terms. The date at
          the top shows the latest version.
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
