import { BroadcastIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SCHEDULE_ENTRY_TYPES, type ScheduleEntryType } from "@/domain/enums";
import type { LiturgicalDay } from "@/domain/liturgy/types";
import type {
  NextScheduledDay,
  ResolvedScheduleItem,
} from "@/domain/schedule/resolve-schedule";
import {
  formatCivilDateLongPtBr,
  formatTimeRangePtBr,
  formatTimeSlotsPtBr,
} from "@/domain/time/civil-date";
import { LiturgicalColorBadge } from "@/ui/liturgy/liturgical-color-badge";

const TYPE_LABELS: Record<ScheduleEntryType, string> = {
  mass: "Missa",
  confession: "Confissão",
  office: "Secretaria",
  visit: "Visitação",
  adoration: "Adoração",
};

const TYPE_GROUP_TITLES: Record<ScheduleEntryType, string> = {
  mass: "Missas",
  confession: "Confissões",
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

  const groupedByType = SCHEDULE_ENTRY_TYPES.map((type) => ({
    type,
    items: items.filter((item) => item.type === type),
  })).filter((group) => group.items.length > 0);

  return (
    <Card className="border-[var(--color-borda)] bg-[var(--color-branco)]">
      <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          <Heading className="flex items-start gap-2 font-[family-name:var(--font-title)] text-lg leading-snug font-semibold text-[var(--color-azul-profundo)] sm:items-center sm:text-xl">
            <ClockIcon
              aria-hidden="true"
              weight="regular"
              className="mt-0.5 size-5 shrink-0 sm:mt-0"
            />
            <span>{formatCivilDateLongPtBr(date)}</span>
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
                        {formatTimeSlotsPtBr(item.slots)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {groupedByType.map(({ type, items: groupItems }) => (
              <div key={type} className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-azul-mariano)]">
                  {TYPE_GROUP_TITLES[type]}
                </h3>

                <ul className="divide-y divide-[var(--color-borda)]">
                  {groupItems.map((item, index) => {
                    const communityLabel = item.communityId
                      ? (communityNames.get(item.communityId) ??
                        "Igreja Matriz")
                      : "Igreja Matriz";

                    const slotLabels = item.slots
                      .map((slot) => formatSlotLabel(slot, item.tags))
                      .filter((value): value is string => Boolean(value));
                    const uniqueLabels = Array.from(new Set(slotLabels));
                    const hasBroadcast = item.slots.some(
                      (slot) => slot.broadcastPlanned,
                    );

                    return (
                      <li
                        key={`${type}-${item.communityId ?? "all"}-${index}`}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-[var(--color-azul-profundo)] sm:text-base">
                              {communityLabel}
                            </span>
                            {item.isException && (
                              <Badge variant="secondary">
                                Horário especial
                                {item.exceptionTitle
                                  ? ` · ${item.exceptionTitle}`
                                  : ""}
                              </Badge>
                            )}
                          </div>

                          {uniqueLabels.map((label) => (
                            <p
                              key={label}
                              className="text-xs text-[var(--color-tinta-suave)]"
                            >
                              {label}
                            </p>
                          ))}

                          {item.note && (
                            <p className="text-xs text-[var(--color-tinta-suave)]">
                              {item.note}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-end gap-1.5 text-right text-sm font-bold tabular-nums text-[var(--color-azul-profundo)] sm:text-base">
                          {hasBroadcast && (
                            <BroadcastIcon
                              aria-label="Transmissão ao vivo prevista"
                              weight="regular"
                              className="size-4 shrink-0 text-[var(--color-azul-mariano)]"
                            />
                          )}
                          <span>
                            {item.slots.length === 1
                              ? formatTimeRangePtBr(
                                  item.slots[0]!.start,
                                  item.slots[0]!.end,
                                )
                              : formatTimeSlotsPtBr(item.slots)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
