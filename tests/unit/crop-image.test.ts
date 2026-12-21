import { describe, expect, it } from "vitest";
import {
  clampCropOffset,
  computeDisplayedSize,
  computeSourceCropRect,
} from "@/lib/crop-image";

describe("crop-image math", () => {
  it("cobre todo o quadro 16:9 sem faixas vazias para imagem retrato", () => {
    const dims = {
      naturalWidth: 1000,
      naturalHeight: 2000,
      frameWidth: 640,
      frameHeight: 360,
      zoom: 1,
    };

    const displayed = computeDisplayedSize(dims);
    expect(displayed.width).toBeCloseTo(640);
    expect(displayed.height).toBeCloseTo(1280);

    const rect = computeSourceCropRect({ x: 0, y: 0 }, dims);
    expect(rect.sx).toBeCloseTo(0);
    expect(rect.sw).toBeCloseTo(1000);
    expect(rect.sh).toBeCloseTo(562.5);
    expect(rect.sy).toBeCloseTo((2000 - 562.5) / 2);
  });

  it("limita o deslocamento para não expor bordas vazias", () => {
    const dims = {
      naturalWidth: 1600,
      naturalHeight: 900,
      frameWidth: 640,
      frameHeight: 360,
      zoom: 1,
    };

    // Com proporção exata 16:9 e zoom 1, qualquer pan é limitado a 0
    expect(clampCropOffset({ x: 150, y: -80 }, dims)).toEqual({ x: 0, y: 0 });

    // Com zoom 2x, permite arrastar até metade do quadro em cada direção
    const zoomed = { ...dims, zoom: 2 };
    expect(clampCropOffset({ x: 999, y: -999 }, zoomed)).toEqual({
      x: 320,
      y: -180,
    });
  });

  it("converte o pan no limite superior esquerdo para (0, 0) em pixels naturais", () => {
    const dims = {
      naturalWidth: 1600,
      naturalHeight: 900,
      frameWidth: 640,
      frameHeight: 360,
      zoom: 2,
    };

    const rect = computeSourceCropRect({ x: 320, y: 180 }, dims);
    expect(rect.sx).toBeCloseTo(0);
    expect(rect.sy).toBeCloseTo(0);
    expect(rect.sw).toBeCloseTo(800);
    expect(rect.sh).toBeCloseTo(450);
  });
});
