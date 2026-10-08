"use client";

import Link from "next/link";
import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { login, signup } from "@/actions/auth";
import { requestPasswordReset, resetPassword } from "@/actions/passwordReset";
import { AuthDivider, GoogleSignInButton } from "@/components/GoogleSignInButton";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-[var(--radius-field)] bg-chili-50 px-3 py-2 text-sm text-chili-500">
      {message}
    </p>
  );
}

const GOOGLE_ERRORS: Record<string, string> = {
  "google-off": "Google sign-in is not configured yet. Use email for now.",
  "google-denied": "Google sign-in was cancelled.",
  "google-failed": "Google sign-in failed. Try again or use email.",
  "google-state": "Google sign-in expired. Try Continue with Google again.",
  "google-unverified": "Verify your Google email, then try again.",
};

export function LoginForm({ next, googleEnabled = false, googleError }: { next?: string; googleEnabled?: boolean; googleError?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  const banner = googleError ? GOOGLE_ERRORS[googleError] || GOOGLE_ERRORS["google-failed"] : state?.error;

  return (
    <div className="flex flex-col gap-4">
      <FormError message={banner} />
      {googleEnabled && (
        <>
          <GoogleSignInButton next={next} />
          <AuthDivider />
        </>
      )}
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={next ?? ""} />
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required autoFocus />
        </Field>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="password" className="text-sm font-medium text-ink">
              Password
            </label>
            <Link href="/forgot-password" className="text-sm font-medium text-loom-600 hover:underline">
              Forgot?
            </Link>
          </div>
          <PasswordInput id="password" name="password" autoComplete="current-password" required />
        </div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Logging in…" : "Log in with email"}
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-loom-600 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export function SignupForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const [state, action, pending] = useActionState(signup, undefined);
  return (
    <div className="flex flex-col gap-4">
      <FormError message={state?.error} />
      {googleEnabled && (
        <>
          <GoogleSignInButton label="Continue with Google" />
          <AuthDivider label="or sign up with email" />
        </>
      )}
      <form action={action} className="flex flex-col gap-4">
        <Field label="Full name" htmlFor="name">
          <Input id="name" name="name" autoComplete="name" required autoFocus={!googleEnabled} />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required />
        </Field>
        <Field label="Password" htmlFor="password" hint="At least 6 characters.">
          <PasswordInput id="password" name="password" autoComplete="new-password" minLength={6} required />
        </Field>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Creating account…" : "Create account"}
        </Button>
        <p className="text-center text-xs text-muted">
          By continuing you agree to our{" "}
          <Link href="/terms" className="font-medium text-loom-600 hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-medium text-loom-600 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-loom-600 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  if (state?.ok) {
    return (
      <div className="flex flex-col gap-4">
        <div role="status" className="flex gap-3 rounded-[var(--radius-field)] bg-leaf-50 px-3 py-3 text-sm text-leaf-700">
          <MailCheck className="mt-0.5 size-5 shrink-0" />
          <p>{state.message}</p>
        </div>
        {state.devLink && (
          <p className="break-all rounded-[var(--radius-field)] border border-dashed border-line px-3 py-2 text-xs text-muted">
            Email isn&apos;t set up on this computer, so here is the link (development only):{" "}
            <Link href={state.devLink.replace(/^https?:\/\/[^/]+/, "")} className="font-semibold text-loom-600 hover:underline">
              open reset page
            </Link>
          </p>
        )}
        <Link href="/login" className="text-center text-sm font-semibold text-loom-600 hover:underline">
          Back to log in
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormError message={state?.error} />
      <Field label="Email" htmlFor="email" hint="We'll email you a link to choose a new password.">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
      <Link href="/login" className="text-center text-sm font-semibold text-loom-600 hover:underline">
        Back to log in
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <FormError message={state?.error} />
      <Field label="New password" htmlFor="password" hint="At least 6 characters.">
        <PasswordInput id="password" name="password" autoComplete="new-password" minLength={6} required />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm">
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" minLength={6} required />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </Button>
      {state?.error && (
        <Link href="/forgot-password" className="text-center text-sm font-semibold text-loom-600 hover:underline">
          Request a new link
        </Link>
      )}
    </form>
  );
}
