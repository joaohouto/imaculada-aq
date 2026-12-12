"use client";

import {
  ArrowRightIcon,
  ArrowSquareOutIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import type { LinkImageLayout } from "@/server/schemas/banner-link.schema";
import { LinkIcon } from "@/ui/links/link-icon";

export interface LinkCardPreviewProps {
  readonly label: string;
  readonly url: string;
  readonly icon?: string;
  readonly imageUrl?: string;
  readonly imageLayout?: LinkImageLayout;
}

export function LinkCardPreview({
  label,
  url,
  icon,
  imageUrl,
  imageLayout = "icon",
}: LinkCardPreviewProps) {
  const isExternal =
    url.trim().startsWith("http://") || url.trim().startsWith("https://");
  const displayLabel = label.trim() || "Título do botão";
  const hasImage = Boolean(imageUrl && imageUrl.trim());
  const isBanner = hasImage && imageLayout === "banner";

  return (
    <div className="space-y-1.5 rounded-[var(--radius-field)] border border-dashed border-[var(--color-borda)] bg-[var(--color-marfim)] p-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-tinta-suave)]">
        Prévia em /links
      </p>
      <div className="mx-auto max-w-md overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-azul-mariano)] bg-[var(--color-branco)] text-left text-base font-semibold text-[var(--color-azul-profundo)]">
        {isBanner && imageUrl && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={imageUrl}
            alt=""
            aria-hidden="true"
            className="aspect-[16/9] w-full object-cover"
          />
        )}
        <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
          <span className="flex items-center gap-3">
            {hasImage && !isBanner && imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={imageUrl}
                alt=""
                aria-hidden="true"
                className="size-10 shrink-0 rounded-[var(--radius-field)] object-cover"
              />
            ) : icon ? (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-field)] bg-[var(--color-pedra)] text-[var(--color-azul-mariano)]">
                <LinkIcon name={icon} className="size-5" />
              </span>
            ) : null}
            <span>{displayLabel}</span>
          </span>
          {isExternal ? (
            <CaretRightIcon
              aria-hidden="true"
              weight="light"
              className="size-5 shrink-0"
            />
          ) : (
            <ArrowRightIcon
              aria-hidden="true"
              weight="light"
              className="size-5 shrink-0"
            />
          )}
        </div>
      </div>
    </div>
  );
}
