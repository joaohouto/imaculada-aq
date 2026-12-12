import { z } from "zod";
import { PASTORAL_KINDS } from "@/domain/enums";

const optionalTrimmed = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(max).optional(),
  );

const optionalPhotoUrl = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z
    .string()
    .trim()
    .url("Informe uma URL de imagem válida.")
    .max(500)
    .optional(),
);

export const createPastoralSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome da pastoral.").max(140),
  kind: z.enum(PASTORAL_KINDS).default("pastoral"),
  description: z.string().trim().max(2000).default(""),
  photoPublicId: optionalTrimmed(240),
  photoUrl: optionalPhotoUrl,
  publicContact: optionalTrimmed(160),
  contactConsent: z.boolean().default(false),
  active: z.boolean().default(true),
});

export type CreatePastoralInput = z.infer<typeof createPastoralSchema>;

export const updatePastoralSchema = createPastoralSchema.partial();
export type UpdatePastoralInput = z.infer<typeof updatePastoralSchema>;

export interface PastoralDto {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly kind: (typeof PASTORAL_KINDS)[number];
  readonly description: string;
  readonly photoPublicId?: string;
  readonly photoUrl?: string;
  readonly publicContact?: string;
  readonly contactConsent: boolean;
  readonly active: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/**
 * Versão pública de Pastoral (LGPD): remove publicContact se contactConsent !== true.
 */
export function toPublicPastoralDto(pastoral: PastoralDto): PastoralDto {
  if (pastoral.contactConsent) {
    return pastoral;
  }
  const rest = { ...pastoral };
  delete (rest as { publicContact?: string }).publicContact;
  return rest;
}
