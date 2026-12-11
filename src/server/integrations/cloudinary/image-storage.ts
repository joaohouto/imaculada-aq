import crypto from "node:crypto";
import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const IMAGE_PRESETS = {
  card: "c_fill,w_640,h_400,f_auto,q_auto",
  cover: "c_fill,w_1200,h_675,f_auto,q_auto",
  hero: "c_fill,w_1600,h_900,f_auto,q_auto",
  og: "c_fill,w_1200,h_630,f_auto,q_auto",
} as const;

export type ImagePreset = keyof typeof IMAGE_PRESETS;

export const ALLOWED_UPLOAD_FOLDERS = [
  "posts",
  "albums",
  "institutional",
  "links",
] as const;

export const uploadSignRequestSchema = z.object({
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES, {
    error: "Tipo de imagem não permitido. Use JPEG, PNG ou WebP.",
  }),
  sizeBytes: z
    .number()
    .int()
    .positive("Tamanho de arquivo inválido.")
    .max(MAX_IMAGE_SIZE_BYTES, "A imagem deve ter no máximo 5 MB."),
  folder: z.enum(ALLOWED_UPLOAD_FOLDERS).default("posts"),
});

export type UploadSignRequest = z.infer<typeof uploadSignRequestSchema>;

export interface SignedUploadParams {
  readonly uploadUrl: string;
  readonly cloudName: string;
  readonly apiKey: string;
  readonly timestamp: number;
  readonly folder: string;
  readonly signature: string;
}

export interface ImageStorage {
  signUpload(request: UploadSignRequest, now?: Date): SignedUploadParams;
  url(publicId: string, preset: ImagePreset): string;
  destroyAsset(
    publicId: string,
    options?: { readonly now?: Date; readonly fetchImpl?: typeof fetch },
  ): Promise<{ readonly ok: boolean; readonly result?: string }>;
}

export function createCloudinaryStorage(config: {
  readonly cloudName: string;
  readonly apiKey: string;
  readonly apiSecret: string;
}): ImageStorage {
  return {
    signUpload(request, now = new Date()) {
      const parsed = uploadSignRequestSchema.parse(request);
      const timestamp = Math.floor(now.getTime() / 1000);
      const folder = `imaculada/${parsed.folder}`;

      // Assinatura Cloudinary: parâmetros ordenados alfabeticamente + apiSecret
      const toSign = `folder=${folder}&timestamp=${timestamp}${config.apiSecret}`;
      const signature = crypto.createHash("sha1").update(toSign).digest("hex");

      return {
        uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
        cloudName: config.cloudName,
        apiKey: config.apiKey,
        timestamp,
        folder,
        signature,
      };
    },

    url(publicId, preset) {
      const cleanId = publicId.replace(/^\/+/, "");
      const transform = IMAGE_PRESETS[preset];
      return `https://res.cloudinary.com/${encodeURIComponent(config.cloudName)}/image/upload/${transform}/${cleanId}`;
    },

    async destroyAsset(publicId, options = {}) {
      const cleanId = publicId.trim().replace(/^\/+/, "");
      if (!cleanId) {
        return { ok: false };
      }

      const now = options.now ?? new Date();
      const timestamp = Math.floor(now.getTime() / 1000);
      const toSign = `public_id=${cleanId}&timestamp=${timestamp}${config.apiSecret}`;
      const signature = crypto.createHash("sha1").update(toSign).digest("hex");

      const body = new URLSearchParams({
        public_id: cleanId,
        api_key: config.apiKey,
        timestamp: String(timestamp),
        signature,
      });

      const fetchFn = options.fetchImpl ?? fetch;
      const response = await fetchFn(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/destroy`,
        {
          method: "POST",
          body,
          signal: AbortSignal.timeout(10_000),
        },
      );

      if (!response.ok) {
        return { ok: false };
      }

      const payload = (await response.json()) as { result?: string };
      return {
        ok: payload.result === "ok" || payload.result === "not found",
        result: payload.result,
      };
    },
  };
}
