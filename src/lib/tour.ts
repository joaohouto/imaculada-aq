import rawScenes from "@/content/tour-360/scenes.json";
import {
  tourConfigSchema,
  validateTourGraph,
  type TourConfig,
} from "@/domain/tour/schema";

export function loadTourConfig(): TourConfig {
  const parsed = tourConfigSchema.parse(rawScenes);
  const graphCheck = validateTourGraph(parsed);
  if (!graphCheck.valid) {
    throw new Error(
      `Configuração de tour 360° inválida: ${graphCheck.errors.join(" ")}`,
    );
  }
  return parsed;
}
