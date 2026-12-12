import { z } from "zod";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_UPLOAD_FOLDERS,
  MAX_IMAGE_SIZE_BYTES,
} from "@/server/integrations/cloudinary/image-storage";

export const createMediaAssetSchema = z.object({
  publicId: z.string().trim().min(1, "publicId obrigatório.").max(300),
  url: z
    .string()
    .trim()
    .max(600)
    .refine(
      (v) => v.startsWith("https://") || v.startsWith("http://"),
      "URL da imagem inválida.",
    ),
  folder: z.enum(ALLOWED_UPLOAD_FOLDERS).default("posts"),
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES, {
    message: "Tipo de arquivo não permitido. Use JPEG, PNG ou WebP.",
  }),
  sizeBytes: z
    .number()
    .int()
    .positive("O tamanho do arquivo deve ser maior que zero.")
    .max(MAX_IMAGE_SIZE_BYTES, "A imagem excede o tamanho máximo de 5 MB."),
  originalFilename: z.string().trim().max(200).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

export type CreateMediaAssetInput = z.infer<typeof createMediaAssetSchema>;

export interface MediaAssetDto {
  readonly id: string;
  readonly publicId: string;
  readonly url: string;
  readonly folder: (typeof ALLOWED_UPLOAD_FOLDERS)[number];
  readonly mimeType: (typeof ALLOWED_IMAGE_MIME_TYPES)[number];
  readonly sizeBytes: number;
  readonly originalFilename?: string;
  readonly width?: number;
  readonly height?: number;
  readonly uploadedBy: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
