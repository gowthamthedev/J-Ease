import "server-only";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";

type SessionData = { userId?: string; v?: number };

function sessionOptions() {
  const password = process.env.SESSION_SECRET;
  if (!password || password.length < 32) {
    throw new Error("SESSION_SECRET must be set to at least 32 characters (see .env.example).");
  }
  return {
    password,
    cookieName: "jease_session",
    ttl: 60 * 60 * 24 * 7,
    cookieOptions: { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" },
  };
}

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions());
}

export async function startSession(userId: string) {
  const session = await getSession();
  const user = await db.user.findUnique({ where: { id: userId }, select: { sessionVersion: true } });
  session.userId = userId;
  session.v = user?.sessionVersion ?? 0;
  await session.save();
}

export async function endSession() {
  const session = await getSession();
  session.destroy();
}

/** The signed-in user, or null. Cached for the duration of one request. */
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session.userId) return null;
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: {
      sessionVersion: true,
      avatarVersion: true,
      id: true,
      name: true,
      email: true,
      locality: true,
      lat: true,
      lng: true,
      radiusKm: true,
      mode: true,
      onboarded: true,
      trustScore: true,
      ratingAvg: true,
      ratingCount: true,
    },
  });
  // Sessions from before a password reset are no longer valid.
  if (!user || (session.v ?? 0) !== user.sessionVersion) return null;
  return user;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** For pages: sends visitors to the login screen. */
export async function requireUser(nextPath?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  return user;
}

/** For Server Actions: throws instead of redirecting. */
export async function requireActionUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("You need to log in first.");
  return user;
}

export const isDemoMode = () => process.env.DEMO_MODE === "true";
