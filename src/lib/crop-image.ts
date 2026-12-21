export interface CropDimensions {
  readonly naturalWidth: number;
  readonly naturalHeight: number;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly zoom: number;
}

export interface CropOffset {
  readonly x: number;
  readonly y: number;
}

/**
 * Calcula a escala mínima ("cover") para que a imagem preencha todo o quadro de recorte
 * sem deixar faixas vazias, multiplicada pelo fator de zoom atual.
 */
export function computeDisplayedSize(dims: CropDimensions): {
  readonly width: number;
  readonly height: number;
  readonly scale: number;
} {
  const baseScale = Math.max(
    dims.frameWidth / dims.naturalWidth,
    dims.frameHeight / dims.naturalHeight,
  );
  const scale = baseScale * Math.max(1, dims.zoom);
  return {
    width: dims.naturalWidth * scale,
    height: dims.naturalHeight * scale,
    scale,
  };
}

/**
 * Limita o deslocamento (pan) para que as bordas da imagem nunca entrem para dentro do quadro.
 */
export function clampCropOffset(
  offset: CropOffset,
  dims: CropDimensions,
): CropOffset {
  const { width, height } = computeDisplayedSize(dims);
  const maxX = Math.max(0, (width - dims.frameWidth) / 2);
  const maxY = Math.max(0, (height - dims.frameHeight) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)) || 0,
    y: Math.min(maxY, Math.max(-maxY, offset.y)) || 0,
  };
}

/**
 * Converte o deslocamento visual no quadro para o retângulo de origem (em pixels naturais).
 */
export function computeSourceCropRect(
  offset: CropOffset,
  dims: CropDimensions,
): {
  readonly sx: number;
  readonly sy: number;
  readonly sw: number;
  readonly sh: number;
} {
  const clamped = clampCropOffset(offset, dims);
  const { width, height, scale } = computeDisplayedSize(dims);

  const imageLeftInFrame = (dims.frameWidth - width) / 2 + clamped.x;
  const imageTopInFrame = (dims.frameHeight - height) / 2 + clamped.y;

  const sx = Math.max(0, -imageLeftInFrame / scale);
  const sy = Math.max(0, -imageTopInFrame / scale);
  const sw = Math.min(dims.naturalWidth - sx, dims.frameWidth / scale);
  const sh = Math.min(dims.naturalHeight - sy, dims.frameHeight / scale);

  return { sx, sy, sw, sh };
}

/**
 * Gera um novo arquivo WebP (ou fallback JPEG) recortado e redimensionado
 * no tamanho ideal para exibição no site.
 */
export async function exportCroppedImage(
  file: File,
  offset: CropOffset,
  dims: CropDimensions,
  options: {
    readonly outputWidth: number;
    readonly outputHeight: number;
    readonly quality?: number;
  },
): Promise<File> {
  const quality = options.quality ?? 0.86;
  const { sx, sy, sw, sh } = computeSourceCropRect(offset, dims);

  // Não ampliar além da resolução disponível no recorte para evitar borrado
  const targetWidth = Math.max(
    1,
    Math.min(options.outputWidth, Math.round(sw)),
  );
  const targetHeight = Math.max(
    1,
    Math.round(targetWidth * (options.outputHeight / options.outputWidth)),
  );

  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Não foi possível preparar o recorte da imagem.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );
    const finalBlob =
      webpBlob && webpBlob.type === "image/webp"
        ? webpBlob
        : await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/jpeg", quality),
          );

    if (!finalBlob) {
      throw new Error("Falha ao gerar o arquivo recortado.");
    }

    const ext = finalBlob.type === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "capa-noticia";
    return new File([finalBlob], `${baseName}.${ext}`, {
      type: finalBlob.type,
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}
