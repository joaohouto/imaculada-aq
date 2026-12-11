"use client";

import { useState } from "react";
import { PlayIcon, YoutubeLogoIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export interface LivestreamPlayerFacadeProps {
  readonly channelId: string;
  readonly channelUrl: string;
  readonly title: string;
}

/**
 * Fachada do player do YouTube (ADR-0007 e LGPD):
 * o iframe de privacidade aprimorada (youtube-nocookie.com) só é montado após clique.
 */
export function LivestreamPlayerFacade({
  channelId,
  channelUrl,
  title,
}: LivestreamPlayerFacadeProps) {
  const [loaded, setLoaded] = useState(false);
  const embedSrc = `https://www.youtube-nocookie.com/embed/live_stream?channel=${encodeURIComponent(channelId)}&autoplay=1`;

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-azul-profundo)]">
        {loaded ? (
          <iframe
            src={embedSrc}
            title={title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div
            data-surface="dark"
            className="flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center text-[var(--color-branco)]"
          >
            <p className="font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-branco)] sm:text-2xl">
              {title}
            </p>
            <p className="max-w-md text-sm text-[var(--color-ouro-claro)]">
              O player do YouTube só é carregado quando você clicar no botão
              abaixo.
            </p>
            <Button
              type="button"
              onClick={() => setLoaded(true)}
              aria-label={`Carregar player de vídeo: ${title}`}
            >
              <PlayIcon aria-hidden="true" weight="light" />
              Assistir agora
            </Button>
          </div>
        )}
      </div>

      <div>
        <a
          href={channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-4 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
        >
          <YoutubeLogoIcon
            aria-hidden="true"
            weight="light"
            className="size-5"
          />
          Assistir no YouTube
        </a>
      </div>
    </div>
  );
}
