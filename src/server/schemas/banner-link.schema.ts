import { z } from "zod";
import { BANNER_TONES } from "@/domain/enums";
import {
  isValidWhatsAppUrl,
  isWhatsAppDomainUrl,
} from "@/domain/validation/whatsapp";
import { civilDateSchema } from "./schedule.schema";

const safeHrefSchema = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) =>
        val.startsWith("/") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      "O link deve começar com /, https:// ou http://.",
    )
    .optional(),
);

export const createBannerSchema = z
  .object({
    text: z
      .string()
      .trim()
      .min(4, "Informe o texto do aviso (mínimo 4 caracteres).")
      .max(240),
    href: safeHrefSchema,
    tone: z.enum(BANNER_TONES).default("info"),
    startDate: civilDateSchema,
    endDate: civilDateSchema,
    active: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.endDate < data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "A data final deve ser igual ou posterior à data inicial.",
      });
    }
  });

export type CreateBannerInput = z.infer<typeof createBannerSchema>;

export interface BannerDto {
  readonly id: string;
  readonly text: string;
  readonly href?: string;
  readonly tone: (typeof BANNER_TONES)[number];
  readonly startDate: string;
  readonly endDate: string;
  readonly active: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export const LINK_IMAGE_LAYOUTS = ["icon", "banner"] as const;
export type LinkImageLayout = (typeof LINK_IMAGE_LAYOUTS)[number];

export const createLinkItemSchema = z
  .object({
    label: z.string().trim().min(2, "Informe o rótulo do botão.").max(80),
    url: z
      .string()
      .trim()
      .max(500)
      .refine(
        (val) =>
          val.startsWith("/") ||
          val.startsWith("https://") ||
          val.startsWith("http://"),
        "A URL deve começar com /, https:// ou http://.",
      )
      .refine(
        (val) => !isWhatsAppDomainUrl(val) || isValidWhatsAppUrl(val),
        "Link do WhatsApp inválido. Use https://wa.me/ seguido de 12 a 13 dígitos.",
      ),
    icon: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.string().trim().max(40).optional(),
    ),
    imageUrl: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z
        .string()
        .trim()
        .max(500)
        .refine(
          (val) => val.startsWith("https://") || val.startsWith("http://"),
          "A URL da imagem deve começar com https://.",
        )
        .optional(),
    ),
    imageLayout: z.enum(LINK_IMAGE_LAYOUTS).default("icon"),
    order: z.coerce.number().int().min(0).max(999).default(0),
    startDate: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      civilDateSchema.optional(),
    ),
    endDate: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      civilDateSchema.optional(),
    ),
    active: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "A data final deve ser igual ou posterior à data inicial.",
      });
    }
  });

export type CreateLinkItemInput = z.infer<typeof createLinkItemSchema>;

export interface LinkItemDto {
  readonly id: string;
  readonly label: string;
  readonly url: string;
  readonly icon?: string;
  readonly imageUrl?: string;
  readonly imageLayout: LinkImageLayout;
  readonly order: number;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly active: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
