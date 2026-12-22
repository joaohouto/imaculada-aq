import {
  BroadcastIcon,
  FacebookLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CurrentLivestreamSummary } from "@/domain/livestream/livestream-state";
import {
  formatCivilDateLongPtBr,
  formatTimePtBr,
} from "@/domain/time/civil-date";
import type { YouTubeLiveStreamDto } from "@/server/integrations/youtube/live-detector";
import { LivestreamPlayerFacade } from "./livestream-player-facade";

export interface LivestreamSectionProps {
  readonly summary: CurrentLivestreamSummary;
  readonly activeLive?: YouTubeLiveStreamDto | null;
  readonly youtubeChannelId: string;
  readonly youtubeChannelUrl: string;
  readonly facebookLiveUrl?: string | null;
}

export function LivestreamSection({
  summary,
  activeLive = null,
  youtubeChannelId,
  youtubeChannelUrl,
  facebookLiveUrl = null,
}: LivestreamSectionProps) {
  if (activeLive) {
    return (
      <Card className="border-2 border-[var(--color-azul-mariano)] bg-[var(--color-branco)]">
        <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
          <CardTitle className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-title)] text-lg leading-snug text-[var(--color-azul-profundo)] sm:text-xl">
            <BroadcastIcon
              aria-hidden="true"
              weight="light"
              className="size-5 shrink-0 text-[var(--color-azul-mariano)]"
            />
            <span>Transmissão</span>
            <Badge className="bg-[var(--color-alerta)] text-[var(--color-branco)]">
              Ao vivo
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <LivestreamPlayerFacade
            channelId={youtubeChannelId}
            channelUrl={youtubeChannelUrl}
            facebookLiveUrl={facebookLiveUrl}
            title={activeLive.title}
            videoId={activeLive.videoId}
            thumbnailUrl={activeLive.thumbnailUrl}
            watchUrl={activeLive.url}
            isConfirmedLive
          />
          <p className="text-sm text-[var(--color-tinta-suave)]">
            Você também pode acompanhar diretamente pelo{" "}
            <a
              href={activeLive.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              YouTube
            </a>
            {facebookLiveUrl ? (
              <>
                {" "}
                ou pelo{" "}
                <a
                  href={facebookLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  Facebook da paróquia
                </a>
              </>
            ) : (
              " da paróquia"
            )}
            .
          </p>
        </CardContent>
      </Card>
    );
  }

  if (summary.status === "live") {
    const formattedTime = formatTimePtBr(summary.slot.start);
    const label = summary.slot.label
      ? `${summary.slot.label} (${formattedTime})`
      : `Transmissão prevista para as ${formattedTime}`;

    return (
      <Card className="border-2 border-[var(--color-azul-mariano)] bg-[var(--color-branco)]">
        <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
          <CardTitle className="flex items-start gap-2 font-[family-name:var(--font-title)] text-lg leading-snug text-[var(--color-azul-profundo)] sm:items-center sm:text-xl">
            <BroadcastIcon
              aria-hidden="true"
              weight="light"
              className="mt-0.5 size-5 shrink-0 text-[var(--color-azul-mariano)] sm:mt-0"
            />
            <span>Transmissão prevista para as {formattedTime}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <LivestreamPlayerFacade
            channelId={youtubeChannelId}
            channelUrl={youtubeChannelUrl}
            facebookLiveUrl={facebookLiveUrl}
            title={label}
          />
          <p className="text-sm text-[var(--color-tinta-suave)]">
            Se a transmissão não começar, assista diretamente pelo{" "}
            <a
              href={youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              YouTube
            </a>
            {facebookLiveUrl ? (
              <>
                {" "}
                ou pelo{" "}
                <a
                  href={facebookLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  Facebook da paróquia
                </a>
              </>
            ) : (
              " da paróquia"
            )}
            .
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-[var(--color-borda)] bg-[var(--color-branco)]">
      <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
        <CardTitle className="flex items-start gap-2 font-[family-name:var(--font-title)] text-lg leading-snug text-[var(--color-azul-profundo)] sm:items-center sm:text-xl">
          <BroadcastIcon
            aria-hidden="true"
            weight="light"
            className="mt-0.5 size-5 shrink-0 sm:mt-0"
          />
          <span>Transmissão das missas</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 pt-5">
        <p className="text-sm text-[var(--color-tinta)] sm:text-base">
          No momento não há transmissão ao vivo em andamento.
        </p>

        {summary.next && (
          <p className="text-sm text-[var(--color-azul-profundo)] sm:text-base">
            <strong>Próxima transmissão prevista:</strong>{" "}
            <span className="inline-block first-letter:uppercase">
              {formatCivilDateLongPtBr(summary.next.date)}
            </span>
            , às {formatTimePtBr(summary.next.slot.start)}
            {summary.next.slot.label ? ` (${summary.next.slot.label})` : ""}.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
