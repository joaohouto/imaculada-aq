import { z } from "zod";

const emptyToUndefined = (value: unknown): unknown => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
};

const emailSchema = z.string().email("E-mail inválido em ADMIN_EMAILS.");

const adminEmailsSchema = z
  .string()
  .default("")
  .transform((raw) =>
    raw
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.length > 0),
  )
  .pipe(z.array(emailSchema));

const booleanFlagSchema = z
  .preprocess(emptyToUndefined, z.enum(["true", "false"]).optional())
  .transform((value) => value === "true");

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    MONGODB_URI: z
      .string({ error: "MONGODB_URI é obrigatório." })
      .trim()
      .refine(
        (value) =>
          value.startsWith("mongodb://") || value.startsWith("mongodb+srv://"),
        "MONGODB_URI deve começar com mongodb:// ou mongodb+srv://.",
      ),
    AUTH_SECRET: z
      .string({ error: "AUTH_SECRET é obrigatório." })
      .trim()
      .min(32, "AUTH_SECRET deve ter pelo menos 32 caracteres."),
    GOOGLE_CLIENT_ID: z
      .string({ error: "GOOGLE_CLIENT_ID é obrigatório." })
      .trim()
      .min(1, "GOOGLE_CLIENT_ID é obrigatório."),
    GOOGLE_CLIENT_SECRET: z
      .string({ error: "GOOGLE_CLIENT_SECRET é obrigatório." })
      .trim()
      .min(1, "GOOGLE_CLIENT_SECRET é obrigatório."),
    ADMIN_EMAILS: adminEmailsSchema,
    NEXT_PUBLIC_SITE_URL: z
      .string({ error: "NEXT_PUBLIC_SITE_URL é obrigatório." })
      .trim()
      .url("NEXT_PUBLIC_SITE_URL deve ser uma URL válida."),
    CLOUDINARY_CLOUD_NAME: z
      .string({ error: "CLOUDINARY_CLOUD_NAME é obrigatório." })
      .trim()
      .min(1, "CLOUDINARY_CLOUD_NAME é obrigatório."),
    CLOUDINARY_API_KEY: z
      .string({ error: "CLOUDINARY_API_KEY é obrigatório." })
      .trim()
      .min(1, "CLOUDINARY_API_KEY é obrigatório."),
    CLOUDINARY_API_SECRET: z
      .string({ error: "CLOUDINARY_API_SECRET é obrigatório." })
      .trim()
      .min(1, "CLOUDINARY_API_SECRET é obrigatório."),
    REVALIDATE_SECRET: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .trim()
        .min(16, "REVALIDATE_SECRET deve ter pelo menos 16 caracteres.")
        .optional(),
    ),
    SENTRY_DSN: z.preprocess(
      emptyToUndefined,
      z.string().trim().url("SENTRY_DSN deve ser uma URL válida.").optional(),
    ),
    E2E_FAKE_AUTH: booleanFlagSchema,
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === "production" && data.E2E_FAKE_AUTH) {
      ctx.addIssue({
        code: "custom",
        path: ["E2E_FAKE_AUTH"],
        message: "E2E_FAKE_AUTH não pode ser ativada em produção.",
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export class EnvValidationError extends Error {
  public readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(
      `Variáveis de ambiente inválidas ou ausentes:\n${issues
        .map((issue) => `  - ${issue}`)
        .join("\n")}`,
    );
    this.name = "EnvValidationError";
    this.issues = issues;
  }
}

export function parseEnv(
  source: Record<string, string | undefined> = process.env,
): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const issues = result.error.issues.map((issue) => {
      const key = issue.path.length > 0 ? issue.path.join(".") : "ambiente";
      return `${key}: ${issue.message}`;
    });
    throw new EnvValidationError(issues);
  }

  return result.data;
}

let cachedEnv: Env | null = null;

export function getEnv(): Env {
  if (cachedEnv === null) {
    cachedEnv = parseEnv(process.env);
  }
  return cachedEnv;
}

export function resetEnvCache(): void {
  cachedEnv = null;
}
