import { z } from "zod";
import { FOOTER_THEME_MODES } from "@/domain/liturgy/footer-theme";
import { LITURGICAL_COLORS } from "@/domain/liturgy/types";
import { isValidWhatsAppUrl } from "@/domain/validation/whatsapp";

const optionalUrlSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().url("Informe uma URL válida.").optional(),
);

const optionalWhatsAppUrlSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z
    .string()
    .trim()
    .refine(
      isValidWhatsAppUrl,
      "Informe um link válido do WhatsApp no formato https://wa.me/5567999999999 (12 a 13 dígitos).",
    )
    .optional(),
);

const optionalEmailSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().email("Informe um e-mail válido.").optional(),
);

export const siteSettingsUpdateSchema = z.object({
  officialName: z.string().trim().min(2).max(200),
  aliases: z.array(z.string().trim().min(1).max(120)).default([]),
  address: z.string().trim().max(300).default(""),
  geo: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  phone: z.string().trim().max(40).default(""),
  cnpj: z.string().trim().max(30).default(""),
  whatsappUrl: optionalWhatsAppUrlSchema,
  email: optionalEmailSchema,
  socials: z
    .object({
      instagram: optionalUrlSchema,
      facebook: optionalUrlSchema,
      youtube: optionalUrlSchema,
    })
    .default({}),
  youtubeChannelId: z.string().trim().max(120).default(""),
  livestream: z
    .object({
      minutesBefore: z.number().int().min(0).max(120).default(15),
      minutesAfter: z.number().int().min(15).max(360).default(90),
    })
    .default({ minutesBefore: 15, minutesAfter: 90 }),
  imagePolicyVersion: z.string().trim().max(40).default("1.0"),
  defaultOgImagePublicId: z.string().trim().max(200).optional(),
  footerTheme: z
    .object({
      mode: z.enum(FOOTER_THEME_MODES).default("default"),
      fixedColor: z.preprocess(
        (value) =>
          typeof value === "string" && value.trim() === "" ? undefined : value,
        z.enum(LITURGICAL_COLORS).optional(),
      ),
    })
    .default({ mode: "default" }),
});

export type SiteSettingsUpdateInput = z.infer<typeof siteSettingsUpdateSchema>;

export const siteSettingsDtoSchema = siteSettingsUpdateSchema.extend({
  id: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type SiteSettingsDto = z.infer<typeof siteSettingsDtoSchema>;
