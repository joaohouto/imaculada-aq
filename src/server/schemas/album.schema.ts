import { z } from "zod";
import {
  validateAlbumUrl,
  type AlbumProvider,
} from "@/domain/drive-url/validate-album-url";
import { CONTENT_STATUSES } from "@/domain/enums";
import { civilDateSchema } from "./schedule.schema";
import { objectIdStringSchema } from "./user.schema";

const optionalObjectId = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  objectIdStringSchema.optional(),
);

export const createAlbumSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Informe um título com pelo menos 3 caracteres.")
    .max(180),
  date: civilDateSchema,
  eventOccurrenceId: optionalObjectId,
  pastoralId: optionalObjectId,
  communityId: optionalObjectId,
  driveUrl: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      const check = validateAlbumUrl(val);
      if (!check.ok) {
        ctx.addIssue({ code: "custom", message: check.error });
      }
    }),
  coverPublicId: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(240).optional(),
  ),
  photographers: z.array(z.string().trim().min(1).max(100)).default([]),
  tags: z.array(z.string().trim().min(1).max(60)).default([]),
  containsMinors: z.boolean().default(false),
  status: z.enum(CONTENT_STATUSES).default("published"),
});

export type CreateAlbumInput = z.infer<typeof createAlbumSchema>;

export interface AlbumDto {
  readonly id: string;
  readonly title: string;
  readonly date: string;
  readonly eventOccurrenceId?: string;
  readonly pastoralId?: string;
  readonly communityId?: string;
  readonly driveUrl: string;
  readonly provider: AlbumProvider;
  readonly coverPublicId?: string;
  readonly photographers: readonly string[];
  readonly tags: readonly string[];
  readonly containsMinors: boolean;
  readonly status: (typeof CONTENT_STATUSES)[number];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
