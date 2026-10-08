import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { SignupForm } from "@/components/AuthForms";
import { googleConfigured } from "@/lib/googleAuth";
import { getCurrentUser } from "@/lib/session";

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell
      title="Join J-Ease"
      subtitle="Continue with Google in one tap, or create an email account. Then set up your area and skills."
    >
      <SignupForm googleEnabled={googleConfigured()} />
    </AuthShell>
  );
}
