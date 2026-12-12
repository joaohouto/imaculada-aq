import { BroadcastIcon, YoutubeLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CurrentLivestreamSummary } from "@/domain/livestream/livestream-state";
import {
  formatCivilDateLongPtBr,
  formatTimePtBr,
} from "@/domain/time/civil-date";
import { LivestreamPlayerFacade } from "./livestream-player-facade";

export interface LivestreamSectionProps {
  readonly summary: CurrentLivestreamSummary;
  readonly youtubeChannelId: string;
  readonly youtubeChannelUrl: string;
}

export function LivestreamSection({
  summary,
  youtubeChannelId,
  youtubeChannelUrl,
}: LivestreamSectionProps) {
  if (summary.status === "live") {
    const label = summary.slot.label
      ? `${summary.slot.label} (${formatTimePtBr(summary.slot.start)})`
      : `Missa ao vivo (${formatTimePtBr(summary.slot.start)})`;

    return (
      <Card className="border-2 border-[var(--color-azul-mariano)] bg-[var(--color-branco)]">
        <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
          <CardTitle className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
            <BroadcastIcon
              aria-hidden="true"
              weight="light"
              className="size-5 text-[var(--color-azul-mariano)]"
            />
            Transmissão ao vivo
            <Badge variant="default">No horário previsto</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <LivestreamPlayerFacade
            channelId={youtubeChannelId}
            channelUrl={youtubeChannelUrl}
            title={label}
          />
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
        {summary.status === "cancelled" ? (
          <div
            role="status"
            className="rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] p-4 text-base font-semibold text-[var(--color-alerta)]"
          >
            <p>Hoje não haverá transmissão.</p>
            {summary.note && (
              <p className="mt-1 font-normal text-[var(--color-tinta)]">
                {summary.note}
              </p>
            )}
          </div>
        ) : (
          <p className="text-base text-[var(--color-tinta)]">
            No momento não há transmissão ao vivo em andamento.
          </p>
        )}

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

        <div>
          <a
            href={youtubeChannelUrl}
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
      </CardContent>
    </Card>
  );
}
