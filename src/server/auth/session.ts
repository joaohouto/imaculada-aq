import { cookies } from "next/headers";
import type { PermissionAction } from "@/domain/enums";
import { can, type PermissionResource } from "@/domain/permissions/can";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { connectDb } from "@/server/db/connect";
import { userRepository } from "@/server/repositories/user.repository";
import type { UserDto } from "@/server/schemas/user.schema";
import {
  createSessionToken,
  SESSION_MAX_AGE_SECONDS,
  verifySessionToken,
} from "./session-token";

export const SESSION_COOKIE_NAME = "imaculada_session";

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET ausente ou menor que 32 caracteres.");
  }
  return secret;
}

export async function setSessionCookie(
  userId: string,
  now: Date = new Date(),
): Promise<void> {
  const token = createSessionToken(userId, getAuthSecret(), now);
  const store = await cookies();

  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Lê o cookie de sessão, valida assinatura/expiração e consulta User no banco
 * para garantir que desativação tenha efeito imediato (ADR-0004).
 */
export async function getSessionUser(
  now: Date = new Date(),
): Promise<UserDto | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  let secret: string;
  try {
    secret = getAuthSecret();
  } catch {
    return null;
  }

  const payload = verifySessionToken(token, secret, now);
  if (!payload) {
    return null;
  }

  await connectDb();
  const user = await userRepository.findById(payload.uid);
  if (!user || user.status !== "active") {
    return null;
  }

  return user;
}

export async function requireAuth(): Promise<UserDto> {
  const user = await getSessionUser();
  if (!user) {
    throw new UnauthorizedError();
  }
  return user;
}

export async function requirePermission(
  action: PermissionAction,
  resource: PermissionResource,
): Promise<UserDto> {
  const user = await requireAuth();
  if (!can(user, action, resource)) {
    throw new ForbiddenError();
  }
  return user;
}
