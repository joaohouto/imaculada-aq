import { z } from "zod";

const SCENE_ID_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidPanoramaSrc(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed.startsWith("/tour-360/") || trimmed.includes("..")) {
    return false;
  }
  return /\.(?:webp|jpe?g|png)$/i.test(trimmed);
}

export const tourLinkSchema = z.object({
  nodeId: z.string().regex(SCENE_ID_REGEX, "ID de destino inválido."),
  yaw: z.number().min(-360).max(360),
  pitch: z.number().min(-90).max(90).default(-8),
  label: z.string().trim().min(1).max(80),
});

export type TourLink = z.infer<typeof tourLinkSchema>;

export const tourSceneSchema = z.object({
  id: z.string().regex(SCENE_ID_REGEX, "ID de cena inválido."),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(300),
  panorama: z
    .string()
    .trim()
    .refine(
      isValidPanoramaSrc,
      "Panorama deve ser um arquivo local em /tour-360/*.webp|.jpg|.png.",
    ),
  defaultYaw: z.number().min(-360).max(360).default(0),
  defaultPitch: z.number().min(-90).max(90).default(0),
  links: z.array(tourLinkSchema).default([]),
});

export type TourScene = z.infer<typeof tourSceneSchema>;

export const tourConfigSchema = z.object({
  isPlaceholder: z.boolean().default(false),
  initialSceneId: z.string().regex(SCENE_ID_REGEX),
  scenes: z.array(tourSceneSchema).min(1),
});

export type TourConfig = z.infer<typeof tourConfigSchema>;

export interface TourGraphValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

/**
 * Valida a integridade referencial do grafo de cenas do tour 360°.
 * Função pura: garante IDs únicos, cena inicial existente e ausência de links quebrados ou auto-referência.
 */
export function validateTourGraph(
  config: TourConfig,
): TourGraphValidationResult {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  for (const scene of config.scenes) {
    if (seenIds.has(scene.id)) {
      errors.push(`Cena duplicada: "${scene.id}".`);
    }
    seenIds.add(scene.id);
  }

  if (!seenIds.has(config.initialSceneId)) {
    errors.push(
      `Cena inicial "${config.initialSceneId}" não encontrada na lista de cenas.`,
    );
  }

  for (const scene of config.scenes) {
    for (const link of scene.links) {
      if (link.nodeId === scene.id) {
        errors.push(`Cena "${scene.id}" aponta para si mesma.`);
      } else if (!seenIds.has(link.nodeId)) {
        errors.push(
          `Cena "${scene.id}" aponta para destino inexistente "${link.nodeId}".`,
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
