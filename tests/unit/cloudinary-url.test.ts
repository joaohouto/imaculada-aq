import { describe, expect, it } from "vitest";
import {
  buildCloudinaryUrl,
  getOptimizedImageUrls,
  isCloudinaryDeliveryUrl,
} from "@/lib/cloudinary-url";

describe("cloudinary-url", () => {
  const sampleUrl =
    "https://res.cloudinary.com/demo/image/upload/v1700000000/imaculada/capa.webp";

  it("identifica URLs de entrega do Cloudinary", () => {
    expect(isCloudinaryDeliveryUrl(sampleUrl)).toBe(true);
    expect(isCloudinaryDeliveryUrl("https://example.com/foto.jpg")).toBe(false);
    expect(isCloudinaryDeliveryUrl("nao-e-url")).toBe(false);
  });

  it("gera URL otimizada e placeholder LQIP borrado para Cloudinary", () => {
    const result = getOptimizedImageUrls(sampleUrl, { width: 800 });
    expect(result.src).toBe(
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_800/v1700000000/imaculada/capa.webp",
    );
    expect(result.placeholderSrc).toBe(
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_10,w_24,e_blur:800/v1700000000/imaculada/capa.webp",
    );
  });

  it("mantém URL externa intacta e sem placeholder Cloudinary", () => {
    const external = "https://cdn.paroquia.org/foto.jpg";
    expect(buildCloudinaryUrl(external, "w_800")).toBe(external);
    expect(getOptimizedImageUrls(external)).toEqual({ src: external });
  });
});
