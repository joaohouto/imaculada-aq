import crypto from "node:crypto";
import { z } from "zod";
import { recordAudit } from "@/server/audit/audit-service";
import { userRepository } from "@/server/repositories/user.repository";
import type { UserDto } from "@/server/schemas/user.schema";

export const googleProfileSchema = z.object({
  sub: z.string().trim().min(1),
  email: z.string().trim().toLowerCase().email(),
  emailVerified: z.boolean(),
  name: z.string().trim().min(1).max(120),
  avatarUrl: z
    .string()
    .trim()
    .refine(
      (v) => v.startsWith("https://") || v.startsWith("http://"),
      "URL inválida",
    )
    .optional(),
});

export type GoogleProfileInput = z.infer<typeof googleProfileSchema>;

export type AuthenticateResult =
  | { readonly ok: true; readonly user: UserDto }
  | {
      readonly ok: false;
      readonly reason:
        | "invalid_profile"
        | "email_not_verified"
        | "not_allowed"
        | "disabled"
        | "sub_mismatch";
    };

function hashEmail(email: string): string {
  return crypto
    .createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex")
    .slice(0, 16);
}

/**
 * Regras de entrada conforme ADR-0004:
 * - Exige e-mail verificado.
 * - Casa primeiro por googleSub; se não existir, por e-mail normalizado.
 * - ADMIN_EMAILS cria apenas o primeiro administrador (quando ainda não há nenhum admin).
 * - Recusa e-mail desconhecido e usuário desativado, gravando AuditLog login_denied sem PII crua.
 */
export async function authenticateGoogleProfile(
  rawProfile: GoogleProfileInput,
  options: {
    readonly adminEmails: readonly string[];
    readonly now?: Date;
  },
): Promise<AuthenticateResult> {
  const now = options.now ?? new Date();
  const parsed = googleProfileSchema.safeParse(rawProfile);

  if (!parsed.success) {
    return { ok: false, reason: "invalid_profile" };
  }

  const profile = parsed.data;
  const emailHash = hashEmail(profile.email);

  if (!profile.emailVerified) {
    await recordAudit({
      action: "login_denied",
      entityType: "auth",
      entityId: emailHash,
      summary: "Tentativa de login negada: e-mail não verificado no Google.",
    });
    return { ok: false, reason: "email_not_verified" };
  }

  // 1. Casamento prioritário por googleSub (imune a troca de e-mail na conta Google)
  let user = await userRepository.findByGoogleSub(profile.sub);

  // 2. Se ainda não há googleSub vinculado, busca pelo e-mail normalizado
  if (!user) {
    user = await userRepository.findByEmail(profile.email);
  }

  // 3. Bootstrap do primeiro administrador via ADMIN_EMAILS
  if (!user) {
    const normalizedAdmins = options.adminEmails.map((item) =>
      item.trim().toLowerCase(),
    );
    const isBootstrapAdmin = normalizedAdmins.includes(profile.email);

    if (isBootstrapAdmin && (await userRepository.countAdmins()) === 0) {
      try {
        const createdAdmin = await userRepository.create({
          email: profile.email,
          name: profile.name,
          role: "admin",
          pastoralIds: [],
          status: "active",
          googleSub: profile.sub,
          ...(profile.avatarUrl ? { avatarUrl: profile.avatarUrl } : {}),
        });
        const updatedAdmin =
          (await userRepository.recordLogin(
            createdAdmin.id,
            now,
            profile.avatarUrl,
          )) ?? createdAdmin;

        await recordAudit({
          actorId: updatedAdmin.id,
          action: "create",
          entityType: "user",
          entityId: updatedAdmin.id,
          summary: "Primeiro administrador criado via ADMIN_EMAILS.",
        });

        return { ok: true, user: updatedAdmin };
      } catch {
        // Corrida concorrente no bootstrap: recarrega usuário já criado
        user = await userRepository.findByEmail(profile.email);
      }
    }

    if (!user) {
      await recordAudit({
        action: "login_denied",
        entityType: "auth",
        entityId: emailHash,
        summary: "Tentativa de login negada: e-mail não cadastrado.",
      });
      return { ok: false, reason: "not_allowed" };
    }
  }

  // 4. Usuário desativado é bloqueado imediatamente
  if (user.status === "disabled") {
    await recordAudit({
      actorId: user.id,
      action: "login_denied",
      entityType: "user",
      entityId: user.id,
      summary: "Tentativa de login negada: usuário desativado.",
    });
    return { ok: false, reason: "disabled" };
  }

  // 5. Se já possui googleSub diferente do informado, recusa
  if (user.googleSub && user.googleSub !== profile.sub) {
    await recordAudit({
      actorId: user.id,
      action: "login_denied",
      entityType: "user",
      entityId: user.id,
      summary: "Tentativa de login negada: googleSub divergente.",
    });
    return { ok: false, reason: "sub_mismatch" };
  }

  // 6. Primeiro login de usuário convidado: ativa e grava googleSub
  if (user.status === "invited" || !user.googleSub) {
    const activated = await userRepository.activateWithGoogleSub(
      user.id,
      profile.sub,
      now,
      profile.avatarUrl,
    );
    if (!activated) {
      return { ok: false, reason: "not_allowed" };
    }
    return { ok: true, user: activated };
  }

  // 7. Login recorrente de usuário ativo
  const updated =
    (await userRepository.recordLogin(user.id, now, profile.avatarUrl)) ?? user;
  return { ok: true, user: updated };
}
