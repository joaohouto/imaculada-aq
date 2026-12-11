/**
 * Otimiza imagens no navegador antes do upload:
 * - Redimensiona proporcionalmente para no máximo maxDimension px
 * - Converte JPEG/PNG/WebP para WebP com qualidade configurável
 * - Faz fallback seguro para o arquivo original caso o ambiente não suporte canvas/WebP
 */
export async function optimizeImageToWebp(
  file: File,
  options: { readonly maxDimension?: number; readonly quality?: number } = {},
): Promise<{
  readonly file: File;
  readonly originalBytes: number;
  readonly optimizedBytes: number;
}> {
  const maxDimension = options.maxDimension ?? 1600;
  const quality = options.quality ?? 0.85;
  const originalBytes = file.size;

  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    typeof createImageBitmap !== "function"
  ) {
    return { file, originalBytes, optimizedBytes: originalBytes };
  }

  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;

    let targetWidth = width;
    let targetHeight = height;
    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      targetWidth = Math.max(1, Math.round(width * ratio));
      targetHeight = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return { file, originalBytes, optimizedBytes: originalBytes };
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );

    if (!blob || blob.type !== "image/webp") {
      return { file, originalBytes, optimizedBytes: originalBytes };
    }

    // Se já era WebP e não reduziu tamanho (nem redimensionou), mantém original
    if (
      file.type === "image/webp" &&
      targetWidth === width &&
      targetHeight === height &&
      blob.size >= originalBytes
    ) {
      return { file, originalBytes, optimizedBytes: originalBytes };
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "imagem";
    const optimizedFile = new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });

    return {
      file: optimizedFile,
      originalBytes,
      optimizedBytes: optimizedFile.size,
    };
  } catch {
    return { file, originalBytes, optimizedBytes: originalBytes };
  }
}
