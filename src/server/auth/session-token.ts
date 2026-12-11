import crypto from "node:crypto";
import { z } from "zod";

export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 dias
export const SESSION_IDLE_TIMEOUT_SECONDS = 8 * 60 * 60; // 8 horas de inatividade

const sessionPayloadSchema = z.object({
  uid: z.string().min(1),
  iat: z.number().int().positive(),
  exp: z.number().int().positive(),
  lastActiveAt: z.number().int().positive(),
});

export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

function sign(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(
  userId: string,
  secret: string,
  now: Date = new Date(),
): string {
  const nowSeconds = Math.floor(now.getTime() / 1000);
  const payload: SessionPayload = {
    uid: userId,
    iat: nowSeconds,
    exp: nowSeconds + SESSION_MAX_AGE_SECONDS,
    lastActiveAt: nowSeconds,
  };

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = sign(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
  now: Date = new Date(),
): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encoded, providedSignature] = parts;
  if (!encoded || !providedSignature) {
    return null;
  }

  const expectedSignature = sign(encoded, secret);
  const providedBuf = Buffer.from(providedSignature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  const parsed = sessionPayloadSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return null;
  }

  const nowSeconds = Math.floor(now.getTime() / 1000);
  if (nowSeconds >= parsed.data.exp) {
    return null;
  }
  if (nowSeconds - parsed.data.lastActiveAt > SESSION_IDLE_TIMEOUT_SECONDS) {
    return null;
  }

  return parsed.data;
}
