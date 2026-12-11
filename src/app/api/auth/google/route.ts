import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import {
  buildGoogleAuthorizationUrl,
  generateOAuthState,
  generatePkcePair,
} from "@/server/auth/google-oauth";

const OAUTH_STATE_COOKIE = "imaculada_oauth_state";
const OAUTH_VERIFIER_COOKIE = "imaculada_oauth_verifier";
const OAUTH_COOKIE_MAX_AGE = 10 * 60; // 10 minutos

export async function GET(): Promise<NextResponse> {
  const env = getEnv();
  const state = generateOAuthState();
  const { codeVerifier, codeChallenge } = generatePkcePair();
  const redirectUri = `${env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/api/auth/google/callback`;

  const cookieStore = await cookies();
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: OAUTH_COOKIE_MAX_AGE,
  };

  cookieStore.set(OAUTH_STATE_COOKIE, state, cookieOptions);
  cookieStore.set(OAUTH_VERIFIER_COOKIE, codeVerifier, cookieOptions);

  const authUrl = buildGoogleAuthorizationUrl({
    clientId: env.GOOGLE_CLIENT_ID,
    redirectUri,
    state,
    codeChallenge,
  });

  return NextResponse.redirect(authUrl);
}
