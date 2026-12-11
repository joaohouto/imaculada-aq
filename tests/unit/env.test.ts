import { describe, expect, it } from "vitest";
import { EnvValidationError, parseEnv } from "@/lib/env";

const VALID_ENV: Record<string, string | undefined> = {
  NODE_ENV: "development",
  MONGODB_URI: "mongodb+srv://user:pass@cluster.example.mongodb.net/dev",
  AUTH_SECRET: "a".repeat(32),
  GOOGLE_CLIENT_ID: "google-client-id",
  GOOGLE_CLIENT_SECRET: "google-client-secret",
  ADMIN_EMAILS: " Admin@Paroquia.org.br , segundo@paroquia.org.br ",
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  CLOUDINARY_CLOUD_NAME: "imaculada-dev",
  CLOUDINARY_API_KEY: "123456",
  CLOUDINARY_API_SECRET: "secret-key",
  REVALIDATE_SECRET: "",
  SENTRY_DSN: "",
  E2E_FAKE_AUTH: "false",
};

describe("parseEnv", () => {
  it("valida um conjunto completo e normaliza ADMIN_EMAILS", () => {
    const parsed = parseEnv(VALID_ENV);

    expect(parsed.NODE_ENV).toBe("development");
    expect(parsed.ADMIN_EMAILS).toEqual([
      "admin@paroquia.org.br",
      "segundo@paroquia.org.br",
    ]);
    expect(parsed.E2E_FAKE_AUTH).toBe(false);
    expect(parsed.REVALIDATE_SECRET).toBeUndefined();
    expect(parsed.SENTRY_DSN).toBeUndefined();
  });

  it("falha com mensagem clara quando falta variável obrigatória", () => {
    const missing = { ...VALID_ENV };
    delete missing.MONGODB_URI;
    delete missing.AUTH_SECRET;

    expect(() => parseEnv(missing)).toThrowError(EnvValidationError);
    try {
      parseEnv(missing);
    } catch (error) {
      expect(error).toBeInstanceOf(EnvValidationError);
      const envError = error as EnvValidationError;
      expect(envError.message).toContain("MONGODB_URI");
      expect(envError.message).toContain("AUTH_SECRET");
    }
  });

  it("rejeita MONGODB_URI sem esquema mongodb:// ou mongodb+srv://", () => {
    expect(() =>
      parseEnv({
        ...VALID_ENV,
        MONGODB_URI: "https://example.com/db",
      }),
    ).toThrowError(/MONGODB_URI/);
  });

  it("rejeita AUTH_SECRET curto", () => {
    expect(() =>
      parseEnv({
        ...VALID_ENV,
        AUTH_SECRET: "curto",
      }),
    ).toThrowError(/AUTH_SECRET/);
  });

  it("rejeita e-mail inválido em ADMIN_EMAILS", () => {
    expect(() =>
      parseEnv({
        ...VALID_ENV,
        ADMIN_EMAILS: "valido@example.org,nao-eh-email",
      }),
    ).toThrowError(/ADMIN_EMAILS/);
  });

  it("rejeita E2E_FAKE_AUTH=true em produção", () => {
    expect(() =>
      parseEnv({
        ...VALID_ENV,
        NODE_ENV: "production",
        E2E_FAKE_AUTH: "true",
      }),
    ).toThrowError(/E2E_FAKE_AUTH não pode ser ativada em produção/);
  });

  it("permite E2E_FAKE_AUTH=true em ambiente de teste", () => {
    const parsed = parseEnv({
      ...VALID_ENV,
      NODE_ENV: "test",
      E2E_FAKE_AUTH: "true",
    });

    expect(parsed.E2E_FAKE_AUTH).toBe(true);
  });
});
