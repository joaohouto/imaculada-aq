import { can, type PermissionUser } from "@/domain/permissions/can";
import { ForbiddenError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { siteSettingsRepository } from "@/server/repositories/site-settings.repository";
import {
  siteSettingsUpdateSchema,
  type SiteSettingsDto,
  type SiteSettingsUpdateInput,
} from "@/server/schemas/site-settings.schema";

/**
 * Valores padrão baseados exclusivamente em fatos confirmados em docs/08-conteudo-e-pendencias.md.
 */
export const DEFAULT_PUBLIC_SITE_SETTINGS: SiteSettingsUpdateInput = {
  officialName: "Paróquia Nossa Senhora da Imaculada Conceição",
  aliases: [
    "Paróquia Imaculada Conceição",
    "Igreja Nossa Senhora Imaculada Conceição",
  ],
  address:
    'Praça Nossa Senhora da Imaculada Conceição, na entrada da cidade pela Ponte Roldão de Oliveira ("Ponte Velha")',
  phone: "",
  cnpj: "",
  whatsappUrl: "https://wa.me/556799996607",
  socials: {
    instagram: "https://www.instagram.com/imaculadaconceicao_aq/",
    facebook: "https://www.facebook.com/imaculadaconceicaoms",
    youtube: "https://www.youtube.com/@imaculadaconceicaoms",
  },
  youtubeChannelId: "UC0drZ2N8GyS0KtcTpdG4Rjg",
  livestream: {
    minutesBefore: 15,
    minutesAfter: 90,
  },
  imagePolicyVersion: "1.0",
  footerTheme: {
    mode: "default",
  },
};

export type PublicSiteSettings = SiteSettingsUpdateInput & {
  readonly id?: string;
  readonly updatedAt?: Date;
};

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return DEFAULT_PUBLIC_SITE_SETTINGS;
  }

  try {
    if (!isDbConnected()) {
      await connectDb();
    }
    const stored = await siteSettingsRepository.get();
    return stored ?? DEFAULT_PUBLIC_SITE_SETTINGS;
  } catch {
    return DEFAULT_PUBLIC_SITE_SETTINGS;
  }
}

export async function getSiteSettingsForAdmin(
  actor: PermissionUser | null | undefined,
): Promise<PublicSiteSettings> {
  if (!can(actor, "read", { type: "site_settings" })) {
    throw new ForbiddenError(
      "Apenas administradores podem acessar as configurações do site.",
    );
  }

  const stored = await siteSettingsRepository.get();
  return stored ?? DEFAULT_PUBLIC_SITE_SETTINGS;
}

export async function updateSiteSettings(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<SiteSettingsDto> {
  if (!actor || !can(actor, "update", { type: "site_settings" })) {
    throw new ForbiddenError(
      "Apenas administradores podem alterar as configurações do site.",
    );
  }

  const parsed = siteSettingsUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError("Dados das configurações do site inválidos.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "site_settings",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Configurações do site atualizadas (${saved.officialName}).`,
    },
    () => siteSettingsRepository.upsert(parsed.data),
  );
}
