import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { ResetPasswordForm } from "@/components/AuthForms";
import { db } from "@/lib/db";
import { RESET_ERRORS, checkReset, hashResetToken } from "@/lib/passwordReset";

export default async function ResetPasswordPage(props: PageProps<"/reset-password">) {
  const { token } = await props.searchParams;
  const value = typeof token === "string" ? token : "";
  const row = value ? await db.passwordReset.findUnique({ where: { tokenHash: hashResetToken(value) } }) : null;
  const status = checkReset(row);

  return (
    <AuthShell title="Choose a new password" subtitle="Pick something you haven't used here before.">
      {status === "ok" ? (
        <ResetPasswordForm token={value} />
      ) : (
        <div className="flex flex-col gap-4">
          <p role="alert" className="rounded-[var(--radius-field)] bg-chili-50 px-3 py-2 text-sm text-chili-500">
            {RESET_ERRORS[status]}
          </p>
          <Link href="/forgot-password" className="text-center text-sm font-semibold text-loom-600 hover:underline">
            Request a new link
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
