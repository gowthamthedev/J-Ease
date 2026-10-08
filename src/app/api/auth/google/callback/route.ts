import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { appBaseUrl, exchangeGoogleCode, googleConfigured, parseOAuthState } from "@/lib/googleAuth";
import { startSession } from "@/lib/session";

const STATE_COOKIE = "jease_oauth_state";

function fail(code: string) {
  return NextResponse.redirect(`${appBaseUrl()}/login?error=${encodeURIComponent(code)}`);
}

/** Google redirects here with ?code=&state= */
export async function GET(req: Request) {
  if (!googleConfigured()) return fail("google-off");

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const stateParam = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const jar = await cookies();
  const cookieState = jar.get(STATE_COOKIE)?.value;

  const clearState = (res: NextResponse) => {
    res.cookies.set(STATE_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  };

  if (oauthError) return clearState(fail(oauthError === "access_denied" ? "google-denied" : "google-failed"));
  if (!code || !stateParam) return clearState(fail("google-failed"));

  const parsed = parseOAuthState(stateParam);
  if (!parsed || stateParam !== cookieState) return clearState(fail("google-state"));

  try {
    const profile = await exchangeGoogleCode(code);
    if (profile.email_verified === false) return clearState(fail("google-unverified"));

    let user =
      (await db.user.findUnique({ where: { googleId: profile.sub } })) ??
      (await db.user.findUnique({ where: { email: profile.email } }));

    if (user?.isSample) return clearState(fail("google-failed"));

    if (!user) {
      user = await db.user.create({
        data: {
          name: profile.name,
          email: profile.email,
          googleId: profile.sub,
          passwordHash: null,
        },
      });
    } else if (!user.googleId) {
      user = await db.user.update({
        where: { id: user.id },
        data: {
          googleId: profile.sub,
          // Keep existing name; only fill if blank-ish
          name: user.name?.trim() ? user.name : profile.name,
        },
      });
    }

    await startSession(user.id);
    const dest = user.onboarded ? parsed.next : "/onboarding";
    return clearState(NextResponse.redirect(`${appBaseUrl()}${dest}`));
  } catch (err) {
    console.error("Google OAuth callback:", err instanceof Error ? err.message : err);
    return clearState(fail("google-failed"));
  }
}
