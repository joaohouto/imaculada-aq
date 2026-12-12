import { z } from "zod";
import { CONTENT_STATUSES, POST_CATEGORIES } from "@/domain/enums";
import { objectIdStringSchema } from "./user.schema";

const optionalTrimmed = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(max).optional(),
  );

export const createPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "O título deve ter pelo menos 3 caracteres.")
    .max(180),
  summary: z
    .string()
    .trim()
    .min(10, "Informe um resumo com pelo menos 10 caracteres.")
    .max(400),
  bodyHtml: z
    .string()
    .trim()
    .min(1, "O conteúdo da notícia não pode ficar vazio.")
    .max(100_000),
  coverPublicId: optionalTrimmed(500),
  coverAlt: optionalTrimmed(240),
  category: z.enum(POST_CATEGORIES).default("news"),
  pastoralId: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    objectIdStringSchema.optional(),
  ),
  pinned: z.boolean().default(false),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

export const updatePostSchema = createPostSchema.partial();
export type UpdatePostInput = z.infer<typeof updatePostSchema>;

export interface PostDto {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly summary: string;
  readonly bodyHtml: string;
  readonly coverPublicId?: string;
  readonly coverAlt?: string;
  readonly category: (typeof POST_CATEGORIES)[number];
  readonly pastoralId?: string;
  readonly authorId: string;
  readonly status: (typeof CONTENT_STATUSES)[number];
  readonly publishedAt?: Date;
  readonly pinned: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
