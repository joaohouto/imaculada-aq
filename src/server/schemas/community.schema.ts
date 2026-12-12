import { z } from "zod";

export const createCommunitySchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug inválido."),
  address: z.string().trim().max(300).default(""),
  geo: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  phone: z.string().trim().max(40).optional(),
  photoPublicId: z.string().trim().max(200).optional(),
  photoUrl: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z
      .string()
      .trim()
      .url("Informe uma URL de imagem válida.")
      .max(500)
      .optional(),
  ),
  notes: z.string().trim().max(1000).optional(),
  active: z.boolean().default(true),
});

export type CreateCommunityInput = z.infer<typeof createCommunitySchema>;

export const communityDtoSchema = createCommunitySchema.extend({
  id: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type CommunityDto = z.infer<typeof communityDtoSchema>;
