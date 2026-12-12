import { BroadcastIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ScheduleEntryType } from "@/domain/enums";
import type { ResolvedScheduleItem } from "@/domain/schedule/resolve-schedule";
import {
  formatCivilDateLongPtBr,
  formatTimePtBr,
} from "@/domain/time/civil-date";

const TYPE_LABELS: Record<ScheduleEntryType, string> = {
  mass: "Missa",
  confession: "Confissão",
  office: "Secretaria",
  visit: "Visitação",
  adoration: "Adoração",
};

export interface ScheduleTodayProps {
  readonly date: string;
  readonly items: readonly ResolvedScheduleItem[];
  readonly communityNames: ReadonlyMap<string, string>;
  readonly headingLevel?: "h2" | "h3";
}

export function ScheduleToday({
  date,
  items,
  communityNames,
  headingLevel = "h2",
}: ScheduleTodayProps) {
  const Heading = headingLevel;

  return (
    <Card className="border-[var(--color-borda)] bg-[var(--color-branco)]">
      <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          <Heading className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-azul-profundo)]">
            <ClockIcon aria-hidden="true" weight="light" className="size-5" />
            Hoje ·{" "}
            <span className="inline-block first-letter:uppercase">
              {formatCivilDateLongPtBr(date)}
            </span>
          </Heading>
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-5">
        {items.length === 0 ? (
          <p className="text-base text-[var(--color-tinta-suave)]">
            Não há celebrações ou atendimentos regulares registrados para hoje.
            Confira a programação completa da semana em Horários.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--color-borda)]">
            {items.map((item, index) => (
              <li
                key={`${item.type}-${item.communityId ?? "all"}-${index}`}
                className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {TYPE_LABELS[item.type]}
                    </span>
                    {item.communityId && (
                      <span className="text-sm text-[var(--color-tinta-suave)]">
                        ·{" "}
                        {communityNames.get(item.communityId) ??
                          "Igreja Matriz"}
                      </span>
                    )}
                    {item.isException && (
                      <Badge variant="secondary">
                        Horário especial
                        {item.exceptionTitle ? ` · ${item.exceptionTitle}` : ""}
                      </Badge>
                    )}
                  </div>

                  {item.note && (
                    <p className="text-sm text-[var(--color-tinta-suave)]">
                      {item.note}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {item.slots.map((slot) => (
                    <span
                      key={slot.id}
                      className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-marfim)] px-3 py-1.5 text-base font-bold tabular-nums text-[var(--color-azul-profundo)]"
                    >
                      {slot.end
                        ? `${formatTimePtBr(slot.start)} às ${formatTimePtBr(slot.end)}`
                        : formatTimePtBr(slot.start)}
                      {slot.label && (
                        <span className="font-normal text-[var(--color-tinta-suave)]">
                          ({slot.label})
                        </span>
                      )}
                      {slot.broadcastPlanned && (
                        <BroadcastIcon
                          aria-label="Transmissão ao vivo prevista"
                          weight="light"
                          className="size-4 text-[var(--color-azul-mariano)]"
                        />
                      )}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
