import { NextResponse } from "next/server";
import { appBaseUrl, createOAuthState, googleAuthorizeUrl, googleConfigured } from "@/lib/googleAuth";
import { safeNext } from "@/lib/validators";

const STATE_COOKIE = "jease_oauth_state";

/** Starts Google OAuth. Optional ?next=/path after login. */
export async function GET(req: Request) {
  if (!googleConfigured()) {
    return NextResponse.redirect(`${appBaseUrl()}/login?error=google-off`);
  }

  try {
    const url = new URL(req.url);
    const next = safeNext(url.searchParams.get("next"));
    const state = createOAuthState(next);

    const res = NextResponse.redirect(googleAuthorizeUrl(state));
    res.cookies.set(STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 10,
    });
    return res;
  } catch (err) {
    console.error("Google OAuth start:", err instanceof Error ? err.message : err);
    return NextResponse.redirect(`${appBaseUrl()}/login?error=google-failed`);
  }
}
