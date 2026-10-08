import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

export function appBaseUrl() {
  const fromEnv = process.env.APP_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export function googleConfigured() {
  return !!(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());
}

export function googleRedirectUri() {
  return `${appBaseUrl()}/api/auth/google/callback`;
}

function signState(payload: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET is required for Google sign-in.");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/** Opaque state cookie value: nonce.nextB64.sig (next is base64url so URL encoding is safe). */
export function createOAuthState(nextPath: string) {
  const nonce = randomBytes(16).toString("base64url");
  const next = Buffer.from(nextPath || "/dashboard", "utf8").toString("base64url");
  const body = `${nonce}.${next}`;
  return `${body}.${signState(body)}`;
}

export function parseOAuthState(raw: string | undefined): { next: string } | null {
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [nonce, nextB64, sig] = parts;
  const body = `${nonce}.${nextB64}`;
  const expected = signState(body);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  let next = "/dashboard";
  try {
    next = Buffer.from(nextB64, "base64url").toString("utf8");
  } catch {
    next = "/dashboard";
  }
  if (!next.startsWith("/") || next.startsWith("//")) next = "/dashboard";
  return { next };
}

export function googleAuthorizeUrl(state: string) {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
    access_type: "online",
  });
  return `${AUTH_URL}?${params}`;
}

export type GoogleProfile = { sub: string; email: string; name: string; email_verified?: boolean };

export async function exchangeGoogleCode(code: string): Promise<GoogleProfile> {
  const tokenRes = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: googleRedirectUri(),
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });
  const tokenJson = (await tokenRes.json()) as { access_token?: string; error?: string; error_description?: string };
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(tokenJson.error_description || tokenJson.error || "Google token exchange failed.");
  }

  const profileRes = await fetch(USERINFO_URL, {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    cache: "no-store",
  });
  const profile = (await profileRes.json()) as GoogleProfile & { error?: string };
  if (!profileRes.ok || !profile.sub || !profile.email) {
    throw new Error(profile.error || "Could not read your Google profile.");
  }
  return {
    sub: profile.sub,
    email: profile.email.trim().toLowerCase(),
    name: (profile.name || profile.email.split("@")[0] || "Friend").trim().slice(0, 60),
    email_verified: profile.email_verified,
  };
}
