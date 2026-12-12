const CLOUDINARY_UPLOAD_SEGMENT = "/image/upload/";

export function isCloudinaryDeliveryUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "res.cloudinary.com" &&
      parsed.pathname.includes(CLOUDINARY_UPLOAD_SEGMENT)
    );
  } catch {
    return false;
  }
}

export function buildCloudinaryUrl(
  url: string,
  transformation: string,
): string {
  if (!isCloudinaryDeliveryUrl(url)) {
    return url;
  }
  const idx = url.indexOf(CLOUDINARY_UPLOAD_SEGMENT);
  if (idx === -1) {
    return url;
  }
  const prefix = url.slice(0, idx + CLOUDINARY_UPLOAD_SEGMENT.length);
  const rest = url.slice(idx + CLOUDINARY_UPLOAD_SEGMENT.length);
  return `${prefix}${transformation}/${rest}`;
}

export interface OptimizedImageUrls {
  readonly src: string;
  readonly placeholderSrc?: string;
}

export function getOptimizedImageUrls(
  url: string,
  options?: { readonly width?: number },
): OptimizedImageUrls {
  const width = options?.width ?? 900;
  if (!isCloudinaryDeliveryUrl(url)) {
    return { src: url };
  }
  return {
    src: buildCloudinaryUrl(url, `f_auto,q_auto,c_limit,w_${width}`),
    placeholderSrc: buildCloudinaryUrl(url, "f_auto,q_10,w_24,e_blur:800"),
  };
}
