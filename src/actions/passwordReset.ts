"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { mailConfigured, resetEmail, sendMail } from "@/lib/mailer";
import { RESET_ERRORS, checkReset, hashResetToken, newResetToken } from "@/lib/passwordReset";
import { clientIp, hit, waitMessage } from "@/lib/rateLimit";
import { startSession } from "@/lib/session";
import { firstIssue, forgotSchema, resetSchema, type FormState } from "@/lib/validators";

const SENT = "If an account exists for that email, we've sent a link to reset the password. It works for 30 minutes. Check your spam folder too.";

/** Links in emails use the configured public URL, never a client-supplied Host header. */
async function baseUrl() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") throw new Error("APP_URL must be set in production.");
  const h = await headers();
  return `http://${h.get("host") ?? "localhost:3000"}`;
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = forgotSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const { email } = parsed.data;

  const wait = hit(`reset-ip:${await clientIp()}`, 10, 60 * 60_000) || hit(`reset:${email}`, 3, 60 * 60_000);
  if (wait) return { error: waitMessage(wait) };

  // Same answer whether or not the account exists, so emails can't be probed.
  const user = await db.user.findUnique({ where: { email }, select: { id: true, name: true, isSample: true } });
  if (!user || user.isSample) return { ok: true, message: SENT };

  const { token, tokenHash, expiresAt } = newResetToken();
  await db.$transaction([
    db.passwordReset.deleteMany({ where: { userId: user.id, usedAt: null } }),
    db.passwordReset.create({ data: { userId: user.id, tokenHash, expiresAt } }),
  ]);
  const link = `${await baseUrl()}/reset-password?token=${token}`;
  await sendMail({ to: email, ...resetEmail(user.name, link) });

  // Local development without email set up: show the link so the flow can still be tested.
  const devLink = process.env.NODE_ENV !== "production" && !mailConfigured() ? link : undefined;
  return { ok: true, message: SENT, devLink };
}

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const wait = hit(`reset-submit:${await clientIp()}`, 20, 15 * 60_000);
  if (wait) return { error: waitMessage(wait) };

  const row = await db.passwordReset.findUnique({ where: { tokenHash: hashResetToken(parsed.data.token) } });
  const status = checkReset(row);
  if (status !== "ok") return { error: RESET_ERRORS[status] };

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const [user] = await db.$transaction([
    // Bumping sessionVersion signs the account out everywhere else.
    db.user.update({ where: { id: row!.userId }, data: { passwordHash, sessionVersion: { increment: 1 } }, select: { id: true, onboarded: true } }),
    db.passwordReset.update({ where: { id: row!.id }, data: { usedAt: new Date() } }),
    db.passwordReset.deleteMany({ where: { userId: row!.userId, usedAt: null } }),
  ]);
  await startSession(user.id);
  redirect(user.onboarded ? "/dashboard?done=password" : "/onboarding");
}
