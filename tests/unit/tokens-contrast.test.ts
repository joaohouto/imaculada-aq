import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COLORS, DECORATIVE_ONLY, TEXT_PAIRS } from "@/ui/tokens";

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Cor hexadecimal inválida: ${hex}`);
  }
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return [r, g, b];
}

function channelLuminance(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("Contraste dos tokens (WCAG AA)", () => {
  it("nenhum token decorativo aparece como cor de texto em TEXT_PAIRS", () => {
    const decorativeSet = new Set<string>(DECORATIVE_ONLY);
    for (const pair of TEXT_PAIRS) {
      expect(
        decorativeSet.has(pair.foreground),
        `Token decorativo "${pair.foreground}" não pode ser usado como texto (${pair.label})`,
      ).toBe(false);
    }
  });

  it.each(TEXT_PAIRS)(
    "garante contraste AA para $label",
    ({ foreground, background, largeTextOnly }) => {
      const ratio = contrastRatio(COLORS[foreground], COLORS[background]);
      const minimum = largeTextOnly ? 3.0 : 4.5;
      expect(ratio).toBeGreaterThanOrEqual(minimum);
    },
  );

  it("mantém tokens.ts sincronizado com src/ui/tokens.css", () => {
    const cssPath = path.resolve(process.cwd(), "src/ui/tokens.css");
    const css = fs.readFileSync(cssPath, "utf8").toLowerCase();

    for (const [name, hex] of Object.entries(COLORS)) {
      expect(
        css,
        `Cor "${name}" (${hex}) deve existir em src/ui/tokens.css`,
      ).toContain(hex.toLowerCase());
    }
  });
});
