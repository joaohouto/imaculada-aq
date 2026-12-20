import { describe, expect, it } from "vitest";
import {
  isValidPanoramaSrc,
  tourConfigSchema,
  validateTourGraph,
} from "@/domain/tour/schema";
import { loadTourConfig } from "@/lib/tour";

describe("Tour 360° schema e integridade do grafo (ADR-0014)", () => {
  it("carrega e valida scenes.json do repositório sem erros", () => {
    const config = loadTourConfig();
    expect(config.scenes.length).toBeGreaterThanOrEqual(1);
    expect(validateTourGraph(config)).toEqual({ valid: true, errors: [] });
  });

  it("aceita apenas caminhos locais em /tour-360/*", () => {
    expect(isValidPanoramaSrc("/tour-360/fachada.jpg")).toBe(true);
    expect(isValidPanoramaSrc("/tour-360/altar.webp")).toBe(true);

    expect(isValidPanoramaSrc("/tour-360/../segredo.jpg")).toBe(false);
    expect(
      isValidPanoramaSrc(
        "https://res.cloudinary.com/demo/image/upload/v1/fachada.webp",
      ),
    ).toBe(false);
    expect(isValidPanoramaSrc("https://evil.example.com/pano.jpg")).toBe(false);
    expect(isValidPanoramaSrc("javascript:alert(1)")).toBe(false);
  });

  it("detecta cena inicial inexistente, links quebrados e auto-referência", () => {
    const broken = tourConfigSchema.parse({
      isPlaceholder: true,
      initialSceneId: "nao-existe",
      scenes: [
        {
          id: "fachada",
          name: "Fachada",
          description: "Frente da igreja.",
          panorama: "/tour-360/fachada.jpg",
          links: [
            { nodeId: "fachada", yaw: 0, pitch: 0, label: "Loop" },
            { nodeId: "fantasma", yaw: 90, pitch: 0, label: "Quebrado" },
          ],
        },
      ],
    });

    const result = validateTourGraph(broken);
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(3);
  });
});
