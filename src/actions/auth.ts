"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { clear, clientIp, hit, isLimited, waitMessage } from "@/lib/rateLimit";
import { endSession, isDemoMode, startSession } from "@/lib/session";
import { firstIssue, loginSchema, safeNext, signupSchema, type FormState } from "@/lib/validators";

// Generous enough for a group of friends signing up from one Wi-Fi, strict enough to stop scripts.
const SIGNUPS_PER_IP_PER_HOUR = 30;
const FAILED_LOGINS_PER_EMAIL = 8;
const FAILED_LOGINS_PER_IP = 40;
const LOGIN_WINDOW_MS = 15 * 60_000;

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const wait = hit(`signup:${await clientIp()}`, SIGNUPS_PER_IP_PER_HOUR, 60 * 60_000);
  if (wait) return { error: waitMessage(wait) };

  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const { name, email, password } = parsed.data;

  if (await db.user.findUnique({ where: { email } })) {
    return { error: "That email already has an account. Log in instead." };
  }
  const user = await db.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10) },
  });
  await startSession(user.id);
  redirect("/onboarding");
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  // Only failed attempts count, so friends sharing one network aren't locked out.
  const emailKey = `login:${parsed.data.email}`;
  const ipKey = `login-ip:${await clientIp()}`;
  const wait = isLimited(emailKey, FAILED_LOGINS_PER_EMAIL) || isLimited(ipKey, FAILED_LOGINS_PER_IP);
  if (wait) return { error: waitMessage(wait) };

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    hit(emailKey, FAILED_LOGINS_PER_EMAIL, LOGIN_WINDOW_MS);
    hit(ipKey, FAILED_LOGINS_PER_IP, LOGIN_WINDOW_MS);
    return { error: "Email or password is incorrect." };
  }
  if (!user.passwordHash) {
    return { error: "This account uses Google. Tap Continue with Google instead." };
  }
  if (!(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    hit(emailKey, FAILED_LOGINS_PER_EMAIL, LOGIN_WINDOW_MS);
    hit(ipKey, FAILED_LOGINS_PER_IP, LOGIN_WINDOW_MS);
    return { error: "Email or password is incorrect." };
  }
  clear(emailKey);
  await startSession(user.id);
  redirect(user.onboarded ? safeNext(formData.get("next")) : "/onboarding");
}

export async function logout() {
  await endSession();
  redirect("/");
}

export async function loginAs(formData: FormData) {
  if (!isDemoMode()) throw new Error("Demo login is turned off.");
  const email = String(formData.get("email") ?? "");
  const user = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) throw new Error("That demo account does not exist. Run npm run db:reset.");
  await startSession(user.id);
  redirect(safeNext(formData.get("next")));
}
