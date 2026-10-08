import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
import { googleConfigured } from "@/lib/googleAuth";
import { getCurrentUser } from "@/lib/session";

export default async function LoginPage(props: PageProps<"/login">) {
  const params = await props.searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell title="Welcome back" subtitle="One tap with Google, or email if you prefer.">
      <LoginForm next={next} googleEnabled={googleConfigured()} googleError={error} />
    </AuthShell>
  );
}
