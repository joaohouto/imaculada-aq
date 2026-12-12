import { BroadcastIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ScheduleEntryType } from "@/domain/enums";
import type { LiturgicalDay } from "@/domain/liturgy/types";
import type {
  NextScheduledDay,
  ResolvedScheduleItem,
} from "@/domain/schedule/resolve-schedule";
import {
  formatCivilDateLongPtBr,
  formatTimePtBr,
} from "@/domain/time/civil-date";
import { LiturgicalColorBadge } from "@/ui/liturgy/liturgical-color-badge";

const TYPE_LABELS: Record<ScheduleEntryType, string> = {
  mass: "Missa",
  confession: "Confissão",
  office: "Secretaria",
  visit: "Visitação",
  adoration: "Adoração",
};

function formatSlotLabel(
  slot: ResolvedScheduleItem["slots"][number],
  tags: readonly string[],
): string | undefined {
  if (tags.includes("adoration_after_communion")) {
    return "Missa do Santíssimo, com adoração após a comunhão";
  }
  return slot.label;
}

export interface ScheduleTodayProps {
  readonly date: string;
  readonly items: readonly ResolvedScheduleItem[];
  readonly communityNames: ReadonlyMap<string, string>;
  readonly nextDay?: NextScheduledDay | null;
  readonly liturgicalDay?: LiturgicalDay;
  readonly headingLevel?: "h2" | "h3";
}

export function ScheduleToday({
  date,
  items,
  communityNames,
  nextDay,
  liturgicalDay,
  headingLevel = "h2",
}: ScheduleTodayProps) {
  const Heading = headingLevel;

  return (
    <Card className="border-[var(--color-borda)] bg-[var(--color-branco)]">
      <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          <Heading className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-azul-profundo)]">
            <ClockIcon aria-hidden="true" weight="regular" className="size-5" />
            Hoje ·{" "}
            <span className="inline-block first-letter:uppercase">
              {formatCivilDateLongPtBr(date)}
            </span>
          </Heading>
        </CardTitle>
        {liturgicalDay && (
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[var(--color-tinta)]">
            <span className="font-medium">{liturgicalDay.summaryLabel}</span>
            <LiturgicalColorBadge color={liturgicalDay.color} size="xs" />
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-5">
        {items.length === 0 ? (
          <div className="space-y-3 text-base text-[var(--color-tinta-suave)]">
            <p>
              Não há celebrações ou atendimentos regulares registrados para
              hoje.
            </p>
            {nextDay && (
              <div className="rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-3.5 text-sm text-[var(--color-tinta)]">
                <p className="font-semibold text-[var(--color-azul-profundo)]">
                  Próximos horários (
                  {nextDay.offsetDays === 1 ? "amanhã, " : ""}
                  {formatCivilDateLongPtBr(nextDay.date)}):
                </p>
                <ul className="mt-1.5 space-y-1">
                  {nextDay.items.map((item, idx) => (
                    <li
                      key={`next-${item.type}-${item.communityId ?? "all"}-${idx}`}
                    >
                      <span className="font-semibold">
                        {TYPE_LABELS[item.type]}
                      </span>
                      {item.communityId
                        ? ` (${communityNames.get(item.communityId) ?? "Igreja Matriz"})`
                        : ""}
                      :{" "}
                      <span className="font-bold tabular-nums text-[var(--color-azul-profundo)]">
                        {item.slots
                          .map((s) =>
                            s.end
                              ? `${formatTimePtBr(s.start)} às ${formatTimePtBr(s.end)}`
                              : formatTimePtBr(s.start),
                          )
                          .join(" e ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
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
                  {item.slots.map((slot) => {
                    const label = formatSlotLabel(slot, item.tags);
                    return (
                      <span
                        key={slot.id}
                        className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-marfim)] px-3 py-1.5 text-base font-bold tabular-nums text-[var(--color-azul-profundo)]"
                      >
                        {slot.end
                          ? `${formatTimePtBr(slot.start)} às ${formatTimePtBr(slot.end)}`
                          : formatTimePtBr(slot.start)}
                        {label && (
                          <span className="font-normal text-[var(--color-tinta-suave)]">
                            ({label})
                          </span>
                        )}
                        {slot.broadcastPlanned && (
                          <BroadcastIcon
                            aria-label="Transmissão ao vivo prevista"
                            weight="regular"
                            className="size-4 text-[var(--color-azul-mariano)]"
                          />
                        )}
                      </span>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
