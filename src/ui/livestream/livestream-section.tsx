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
          <CardTitle className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
            <BroadcastIcon
              aria-hidden="true"
              weight="light"
              className="size-5 shrink-0 text-[var(--color-azul-mariano)]"
            />
            <span>Transmissão ao vivo</span>
            <Badge className="bg-[var(--color-alerta)] text-[var(--color-branco)]">
              Ao vivo agora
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
          <CardTitle className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
            <BroadcastIcon
              aria-hidden="true"
              weight="light"
              className="size-5 shrink-0 text-[var(--color-azul-mariano)]"
            />
            Transmissão prevista para as {formattedTime}
            <Badge variant="default">Transmissão prevista</Badge>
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
        <CardTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
          <BroadcastIcon aria-hidden="true" weight="light" className="size-5" />
          Transmissão das missas
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 pt-5">
        <p className="text-base text-[var(--color-tinta)]">
          No momento não há transmissão ao vivo em andamento.
        </p>

        {summary.next && (
          <p className="text-base text-[var(--color-azul-profundo)]">
            <strong>Próxima transmissão prevista:</strong>{" "}
            <span className="inline-block first-letter:uppercase">
              {formatCivilDateLongPtBr(summary.next.date)}
            </span>
            , às {formatTimePtBr(summary.next.slot.start)}
            {summary.next.slot.label ? ` (${summary.next.slot.label})` : ""}.
          </p>
        )}

        <div className="flex flex-wrap gap-2.5">
          <a
            href={youtubeChannelUrl}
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
      </CardContent>
    </Card>
  );
}
