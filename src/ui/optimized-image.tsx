"use client";

import { useCallback, useState } from "react";
import { getOptimizedImageUrls } from "@/lib/cloudinary-url";

export interface OptimizedImageProps {
  readonly src: string;
  readonly alt: string;
  readonly width?: number;
  readonly priority?: boolean;
  readonly className?: string;
  readonly imgClassName?: string;
}

export function OptimizedImage({
  src,
  alt,
  width = 900,
  priority = false,
  className = "",
  imgClassName = "",
}: OptimizedImageProps) {
  const { src: deliverySrc, placeholderSrc } = getOptimizedImageUrls(src, {
    width,
  });
  const [loaded, setLoaded] = useState(!placeholderSrc);

  // Garante revelação imediata quando a imagem já estava em cache antes da hidratação
  const handleImgRef = useCallback((el: HTMLImageElement | null) => {
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  return (
    <div
      className={`relative overflow-hidden bg-[var(--color-pedra)] ${className}`}
    >
      {placeholderSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={placeholderSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          className={`pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-lg transition-opacity duration-500 delay-150 ease-[var(--ease-out)] ${
            loaded ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={handleImgRef}
        src={deliverySrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`relative z-10 h-full w-full object-cover transition-[opacity,filter,scale] duration-500 ease-[var(--ease-out)] ${
          loaded
            ? "scale-100 opacity-100 blur-0"
            : "scale-[1.03] opacity-0 blur-sm"
        } ${imgClassName}`}
      />
    </div>
  );
}
