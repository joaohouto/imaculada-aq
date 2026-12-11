import { describe, expect, it } from "vitest";
import {
  createCloudinaryStorage,
  MAX_IMAGE_SIZE_BYTES,
  uploadSignRequestSchema,
} from "@/server/integrations/cloudinary/image-storage";

describe("ImageStorage / Cloudinary (E6-2 e ADR-0005)", () => {
  const storage = createCloudinaryStorage({
    cloudName: "imaculada-demo",
    apiKey: "123456",
    apiSecret: "segredo-super-seguro",
  });

  it("gera URLs com presets nomeados fixos e assinatura determinística sem expor segredo", () => {
    const coverUrl = storage.url("imaculada/posts/foto-1", "cover");
    expect(coverUrl).toBe(
      "https://res.cloudinary.com/imaculada-demo/image/upload/c_fill,w_1200,h_675,f_auto,q_auto/imaculada/posts/foto-1",
    );

    const fixedNow = new Date("2026-12-10T12:00:00.000Z");
    const signed = storage.signUpload(
      {
        mimeType: "image/webp",
        sizeBytes: 500_000,
        folder: "posts",
      },
      fixedNow,
    );

    expect(signed.folder).toBe("imaculada/posts");
    expect(signed.signature).toMatch(/^[a-f0-9]{40}$/);
    expect(JSON.stringify(signed)).not.toContain("segredo-super-seguro");
  });

  it("rejeita tipo de arquivo inválido e arquivo maior que 5 MB", () => {
    expect(
      uploadSignRequestSchema.safeParse({
        mimeType: "image/svg+xml",
        sizeBytes: 1000,
        folder: "posts",
      }).success,
    ).toBe(false);

    expect(
      uploadSignRequestSchema.safeParse({
        mimeType: "image/jpeg",
        sizeBytes: MAX_IMAGE_SIZE_BYTES + 1,
        folder: "posts",
      }).success,
    ).toBe(false);
  });
});
