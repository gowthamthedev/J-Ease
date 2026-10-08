import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { SignupForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/session";

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell
      title="Join J-Ease"
      subtitle="One account lets you ask for help and offer your own skills to people nearby."
    >
      <SignupForm />
    </AuthShell>
  );
}
