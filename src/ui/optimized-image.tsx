"use client";

import { useState } from "react";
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
          className={`pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-md transition-opacity duration-300 motion-reduce:transition-none ${
            loaded ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={deliverySrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none ${
          loaded ? "opacity-100" : "opacity-0"
        } ${imgClassName}`}
      />
    </div>
  );
}
