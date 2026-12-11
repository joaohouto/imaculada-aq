import { describe, expect, it } from "vitest";
import {
  createSessionToken,
  SESSION_IDLE_TIMEOUT_SECONDS,
  SESSION_MAX_AGE_SECONDS,
  verifySessionToken,
} from "@/server/auth/session-token";

const SECRET = "s".repeat(32);

describe("session-token", () => {
  it("gera e valida token assinado dentro da janela", () => {
    const now = new Date("2026-12-10T12:00:00.000Z");
    const token = createSessionToken("507f1f77bcf86cd799439011", SECRET, now);

    const payload = verifySessionToken(
      token,
      SECRET,
      new Date(now.getTime() + 60_000),
    );
    expect(payload?.uid).toBe("507f1f77bcf86cd799439011");
  });

  it("rejeita token adulterado ou assinado com outro segredo", () => {
    const now = new Date("2026-12-10T12:00:00.000Z");
    const token = createSessionToken("507f1f77bcf86cd799439011", SECRET, now);

    expect(verifySessionToken(`${token}x`, SECRET, now)).toBeNull();
    expect(verifySessionToken(token, "z".repeat(32), now)).toBeNull();
    expect(verifySessionToken("invalido", SECRET, now)).toBeNull();
  });

  it("rejeita token após tempo máximo de inatividade (8h) e após 30 dias", () => {
    const now = new Date("2026-12-10T12:00:00.000Z");
    const token = createSessionToken("507f1f77bcf86cd799439011", SECRET, now);

    const afterIdle = new Date(
      now.getTime() + (SESSION_IDLE_TIMEOUT_SECONDS + 1) * 1000,
    );
    expect(verifySessionToken(token, SECRET, afterIdle)).toBeNull();

    const afterMax = new Date(
      now.getTime() + (SESSION_MAX_AGE_SECONDS + 1) * 1000,
    );
    expect(verifySessionToken(token, SECRET, afterMax)).toBeNull();
  });
});
