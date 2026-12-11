import crypto from "node:crypto";
import { z } from "zod";

const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_ENDPOINT =
  "https://openidconnect.googleapis.com/v1/userinfo";

const googleTokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().optional(),
});

const googleUserinfoSchema = z.object({
  sub: z.string().min(1),
  email: z.string().email(),
  email_verified: z.boolean(),
  name: z.string().min(1).optional(),
  picture: z
    .string()
    .trim()
    .refine(
      (v) => v.startsWith("https://") || v.startsWith("http://"),
      "URL inválida",
    )
    .optional(),
});

export interface GoogleOAuthProfile {
  readonly sub: string;
  readonly email: string;
  readonly emailVerified: boolean;
  readonly name: string;
  readonly avatarUrl?: string;
}

export function generateOAuthState(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function generatePkcePair(): {
  readonly codeVerifier: string;
  readonly codeChallenge: string;
} {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  return { codeVerifier, codeChallenge };
}

export function buildGoogleAuthorizationUrl(params: {
  readonly clientId: string;
  readonly redirectUri: string;
  readonly state: string;
  readonly codeChallenge: string;
}): string {
  const url = new URL(GOOGLE_AUTH_ENDPOINT);
  url.searchParams.set("client_id", params.clientId);
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", params.state);
  url.searchParams.set("code_challenge", params.codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export async function exchangeGoogleCodeForProfile(params: {
  readonly code: string;
  readonly codeVerifier: string;
  readonly clientId: string;
  readonly clientSecret: string;
  readonly redirectUri: string;
}): Promise<GoogleOAuthProfile | null> {
  const tokenResponse = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      code: params.code,
      code_verifier: params.codeVerifier,
      client_id: params.clientId,
      client_secret: params.clientSecret,
      redirect_uri: params.redirectUri,
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!tokenResponse.ok) {
    return null;
  }

  const tokenParsed = googleTokenResponseSchema.safeParse(
    await tokenResponse.json(),
  );
  if (!tokenParsed.success) {
    return null;
  }

  const userinfoResponse = await fetch(GOOGLE_USERINFO_ENDPOINT, {
    headers: {
      Authorization: `Bearer ${tokenParsed.data.access_token}`,
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (!userinfoResponse.ok) {
    return null;
  }

  const userinfoParsed = googleUserinfoSchema.safeParse(
    await userinfoResponse.json(),
  );
  if (!userinfoParsed.success) {
    return null;
  }

  return {
    sub: userinfoParsed.data.sub,
    email: userinfoParsed.data.email,
    emailVerified: userinfoParsed.data.email_verified,
    name: userinfoParsed.data.name ?? userinfoParsed.data.email,
    ...(userinfoParsed.data.picture
      ? { avatarUrl: userinfoParsed.data.picture }
      : {}),
  };
}
