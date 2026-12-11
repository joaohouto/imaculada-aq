import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getEnv } from "@/lib/env";
import { authenticateGoogleProfile } from "@/server/auth/authenticate";
import { exchangeGoogleCodeForProfile } from "@/server/auth/google-oauth";
import { setSessionCookie } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";

const OAUTH_STATE_COOKIE = "imaculada_oauth_state";
const OAUTH_VERIFIER_COOKIE = "imaculada_oauth_verifier";

function redirectToLoginError(siteUrl: string, code: string): NextResponse {
  const target = new URL("/painel/entrar", siteUrl);
  target.searchParams.set("erro", code);
  return NextResponse.redirect(target);
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const env = getEnv();
  const siteUrl = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const { searchParams } = request.nextUrl;

  const code = searchParams.get("code");
  const state = searchParams.get("state");

  const cookieStore = await cookies();
  const savedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  const codeVerifier = cookieStore.get(OAUTH_VERIFIER_COOKIE)?.value;

  cookieStore.delete(OAUTH_STATE_COOKIE);
  cookieStore.delete(OAUTH_VERIFIER_COOKIE);

  if (!code || !state || !savedState || !codeVerifier || state !== savedState) {
    return redirectToLoginError(siteUrl, "sessao-invalida");
  }

  const redirectUri = `${siteUrl}/api/auth/google/callback`;
  const profile = await exchangeGoogleCodeForProfile({
    code,
    codeVerifier,
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
    redirectUri,
  });

  if (!profile) {
    return redirectToLoginError(siteUrl, "falha-google");
  }

  await connectDb();
  const result = await authenticateGoogleProfile(profile, {
    adminEmails: env.ADMIN_EMAILS,
  });

  if (!result.ok) {
    return redirectToLoginError(siteUrl, "acesso-negado");
  }

  await setSessionCookie(result.user.id);
  return NextResponse.redirect(new URL("/painel", siteUrl));
}
