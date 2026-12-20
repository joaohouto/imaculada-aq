"use client";

import { useState } from "react";
import {
  FacebookLogoIcon,
  PlayIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export interface LivestreamPlayerFacadeProps {
  readonly channelId: string;
  readonly channelUrl: string;
  readonly facebookLiveUrl?: string | null;
  readonly title: string;
  readonly videoId?: string | null;
  readonly thumbnailUrl?: string | null;
  readonly watchUrl?: string | null;
  readonly isConfirmedLive?: boolean;
}

/**
 * Fachada do player do YouTube (ADR-0007 e LGPD):
 * o iframe de privacidade aprimorada (youtube-nocookie.com) só é montado após clique.
 * Quando o videoId real da live é detectado, incorporamos `/embed/<videoId>`, que é
 * muito mais confiável do que `/embed/live_stream?channel=...`.
 */
export function LivestreamPlayerFacade({
  channelId,
  channelUrl,
  facebookLiveUrl,
  title,
  videoId,
  thumbnailUrl,
  watchUrl,
  isConfirmedLive = false,
}: LivestreamPlayerFacadeProps) {
  const [loaded, setLoaded] = useState(false);

  const embedSrc = videoId
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`
    : `https://www.youtube-nocookie.com/embed/live_stream?channel=${encodeURIComponent(channelId)}&autoplay=1`;

  const youtubeHref = watchUrl ?? channelUrl;

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-azul-profundo)]">
        {loaded ? (
          <iframe
            src={embedSrc}
            title={title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div
            data-surface="dark"
            className="relative flex h-full w-full flex-col items-center justify-center gap-2.5 px-4 py-3 text-center text-[var(--color-branco)] sm:gap-3.5 sm:p-6"
          >
            {thumbnailUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbnailUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[var(--color-azul-profundo)]/90 via-[var(--color-azul-profundo)]/65 to-[var(--color-azul-profundo)]/50"
                />
              </>
            )}

            <p className="relative z-10 line-clamp-2 max-w-[30ch] font-[family-name:var(--font-title)] text-base font-semibold leading-snug text-[var(--color-branco)] sm:text-xl">
              {title}
            </p>
            <Button
              type="button"
              onClick={() => setLoaded(true)}
              aria-label={`Carregar player de vídeo: ${title}`}
              className="relative z-10"
            >
              <PlayIcon aria-hidden="true" weight="fill" />
              {isConfirmedLive ? "Assistir ao vivo" : "Assistir agora"}
            </Button>
          </div>
        )}
      </div>

      {!loaded && (
        <p className="text-xs text-[var(--color-tinta-suave)]">
          O player do YouTube só é carregado quando você clicar no botão acima.
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        <a
          href={youtubeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-4 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
        >
          <YoutubeLogoIcon
            aria-hidden="true"
            weight="light"
            className="size-5 shrink-0"
          />
          Assistir no YouTube
        </a>

        {facebookLiveUrl && (
          <a
            href={facebookLiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-4 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
          >
            <FacebookLogoIcon
              aria-hidden="true"
              weight="light"
              className="size-5 shrink-0"
            />
            Assistir no Facebook
          </a>
        )}
      </div>
    </div>
  );
}
