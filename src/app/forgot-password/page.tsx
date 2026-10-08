import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { ForgotPasswordForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/session";

export default async function ForgotPasswordPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell title="Forgot your password?" subtitle="Enter the email you signed up with and we'll send you a reset link.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
