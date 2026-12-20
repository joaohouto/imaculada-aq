"use client";

import * as React from "react";
import Link from "next/link";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  buildMonthCalendarGrid,
  formatMonthYearPtBr,
  getEventsOnDate,
  parseCivilYearMonth,
  shiftMonth,
  type CalendarEventItem,
} from "@/domain/events/calendar-month";
import { getLiturgicalMonth } from "@/domain/liturgy/resolve";
import {
  LITURGICAL_COLORS,
  LITURGICAL_RANK_LABELS,
  type LiturgicalColor,
  type LiturgicalDay,
} from "@/domain/liturgy/types";
import { formatCivilDateLongPtBr } from "@/domain/time/civil-date";
import { LiturgicalColorBadge } from "@/ui/liturgy/liturgical-color-badge";

const WEEKDAY_HEADERS = [
  "Dom",
  "Seg",
  "Ter",
  "Qua",
  "Qui",
  "Sex",
  "Sáb",
] as const;

const LITURGICAL_DOT_CLASS: Record<LiturgicalColor, string> = {
  green: "bg-[var(--lit-green)] border-[var(--lit-green)]",
  violet: "bg-[var(--lit-violet)] border-[var(--lit-violet)]",
  white: "bg-[var(--lit-white)] border-[var(--color-azul-profundo)]/60",
  red: "bg-[var(--lit-red)] border-[var(--lit-red)]",
  rose: "bg-[var(--lit-rose)] border-[var(--lit-rose)]",
  gold: "bg-[var(--lit-gold)] border-[var(--lit-gold)]",
};

export interface AgendaExplorerProps {
  readonly today: string;
  readonly calendarEvents: readonly CalendarEventItem[];
}

interface WeekSpanBar {
  readonly event: CalendarEventItem;
  readonly startCol: number; // 0..6
  readonly spanCols: number; // 1..7
}

function buildWeekSpanBars(
  weekDates: readonly string[],
  events: readonly CalendarEventItem[],
): WeekSpanBar[] {
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];
  if (!weekStart || !weekEnd) return [];

  const bars: WeekSpanBar[] = [];
  for (const ev of events) {
    const evStart = ev.startDate;
    const evEnd = ev.endDate ?? ev.startDate;
    if (evEnd < weekStart || evStart > weekEnd) continue;

    const clampedStart = evStart < weekStart ? weekStart : evStart;
    const clampedEnd = evEnd > weekEnd ? weekEnd : evEnd;
    const startCol = weekDates.indexOf(clampedStart);
    const endCol = weekDates.indexOf(clampedEnd);
    if (startCol < 0 || endCol < 0) continue;

    bars.push({
      event: ev,
      startCol,
      spanCols: endCol - startCol + 1,
    });
  }
  return bars;
}

function isVisibleLiturgicalDay(
  day: LiturgicalDay,
  showMemorials: boolean,
): boolean {
  const primary = day.celebrations[0];
  if (!primary) return false;
  if (
    primary.rank === "solemnity" ||
    primary.rank === "feast" ||
    primary.rank === "triduum" ||
    primary.rank === "holy_week"
  ) {
    return true;
  }
  if (showMemorials && primary.rank === "memorial") {
    return true;
  }
  return false;
}

export function AgendaExplorer({ today, calendarEvents }: AgendaExplorerProps) {
  const [layers, setLayers] = React.useState({
    parish: true,
    pastoral: true,
    diocesan: true,
    liturgical: true,
  });
  const [showMemorials, setShowMemorials] = React.useState(false);

  const { year: todayYear, monthIndex: todayMonthIndex } =
    parseCivilYearMonth(today);
  const [viewYear, setViewYear] = React.useState(todayYear);
  const [viewMonthIndex, setViewMonthIndex] = React.useState(todayMonthIndex);
  const [selectedDate, setSelectedDate] = React.useState(today);

  function toggleLayer(key: keyof typeof layers) {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const filteredCalendarEvents = React.useMemo(
    () => calendarEvents.filter((item) => layers[item.category]),
    [calendarEvents, layers],
  );

  const cells = React.useMemo(
    () => buildMonthCalendarGrid(viewYear, viewMonthIndex),
    [viewYear, viewMonthIndex],
  );

  const liturgicalMonthMap = React.useMemo(() => {
    const days = getLiturgicalMonth(viewYear, viewMonthIndex + 1);
    return new Map(days.map((d) => [d.date, d] as const));
  }, [viewYear, viewMonthIndex]);

  const weeks = React.useMemo(() => {
    const rows: (typeof cells)[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [cells]);

  const selectedDayEvents = React.useMemo(
    () => getEventsOnDate(selectedDate, filteredCalendarEvents),
    [filteredCalendarEvents, selectedDate],
  );
  const selectedLiturgicalDay = liturgicalMonthMap.get(selectedDate);

  function goToMonth(delta: number) {
    const next = shiftMonth(viewYear, viewMonthIndex, delta);
    setViewYear(next.year);
    setViewMonthIndex(next.monthIndex);
    const firstOfNext = `${next.year}-${String(next.monthIndex + 1).padStart(2, "0")}-01`;
    setSelectedDate(
      next.year === todayYear && next.monthIndex === todayMonthIndex
        ? today
        : firstOfNext,
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtros de camadas */}
      <div className="rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4">
        <div
          role="group"
          aria-label="Camadas do calendário"
          className="flex flex-wrap items-center gap-2"
        >
          {(
            [
              ["parish", "Paroquial"],
              ["pastoral", "Pastoral"],
              ["diocesan", "Diocesano"],
              ["liturgical", "Litúrgico"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={layers[key]}
              onClick={() => toggleLayer(key)}
              className={`inline-flex min-h-9 cursor-pointer items-center rounded-[var(--radius-pill)] border px-3.5 text-sm font-semibold transition-colors ${
                layers[key]
                  ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                  : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-tinta-suave)] hover:bg-[var(--color-marfim)]"
              }`}
            >
              {label}
            </button>
          ))}

          {layers.liturgical && (
            <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 text-xs font-semibold text-[var(--color-azul-profundo)]">
              <input
                type="checkbox"
                checked={showMemorials}
                onChange={(e) => setShowMemorials(e.target.checked)}
                className="size-4 accent-[var(--color-azul-mariano)]"
              />
              Mostrar memórias
            </label>
          )}
        </div>
      </div>

      {/* Grade mensal do calendário (mobile e desktop) */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-[var(--color-borda)] bg-[var(--color-pedra)] px-3 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Mês anterior"
              onClick={() => goToMonth(-1)}
            >
              <CaretLeftIcon
                aria-hidden="true"
                weight="regular"
                className="size-4"
              />
            </Button>
            <h2 className="min-w-36 text-center font-[family-name:var(--font-title)] text-base font-semibold first-letter:uppercase text-[var(--color-azul-profundo)] sm:min-w-44 sm:text-xl">
              {formatMonthYearPtBr(viewYear, viewMonthIndex)}
            </h2>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Próximo mês"
              onClick={() => goToMonth(1)}
            >
              <CaretRightIcon
                aria-hidden="true"
                weight="regular"
                className="size-4"
              />
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setViewYear(todayYear);
              setViewMonthIndex(todayMonthIndex);
              setSelectedDate(today);
            }}
          >
            Hoje
          </Button>
        </CardHeader>

        <CardContent className="space-y-2.5 px-2 pt-3 pb-4 sm:space-y-3 sm:px-6 sm:pt-4">
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-[var(--color-tinta-suave)] sm:text-xs">
            {WEEKDAY_HEADERS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="space-y-1 sm:space-y-1.5">
            {weeks.map((week, wIdx) => {
              const weekDates = week.map((c) => c.date);
              const multiDayBars = buildWeekSpanBars(
                weekDates,
                filteredCalendarEvents.filter(
                  (ev) => ev.endDate && ev.endDate !== ev.startDate,
                ),
              );

              return (
                <div key={wIdx} className="space-y-1">
                  <div className="grid grid-cols-7 gap-1">
                    {week.map((cell) => {
                      const lit = liturgicalMonthMap.get(cell.date);
                      const showLit =
                        layers.liturgical &&
                        lit &&
                        isVisibleLiturgicalDay(lit, showMemorials);
                      const cellEvents = getEventsOnDate(
                        cell.date,
                        filteredCalendarEvents,
                      );
                      const singleDayEvents = cellEvents.filter(
                        (ev) => !ev.endDate || ev.endDate === ev.startDate,
                      );
                      const isSelected = cell.date === selectedDate;
                      const isToday = cell.date === today;

                      return (
                        <button
                          key={cell.date}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            if (!cell.inCurrentMonth) {
                              const target = parseCivilYearMonth(cell.date);
                              setViewYear(target.year);
                              setViewMonthIndex(target.monthIndex);
                            }
                            setSelectedDate(cell.date);
                          }}
                          className={`flex min-h-14 cursor-pointer flex-col items-center gap-1 rounded-[var(--radius-field)] border p-1 text-center transition-colors sm:min-h-24 sm:items-start sm:p-2 sm:text-left ${
                            isSelected
                              ? "border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] ring-2 ring-[var(--color-azul-mariano)]/30"
                              : isToday
                                ? "border-[var(--color-dourado)] bg-[var(--color-marfim)]"
                                : !cell.inCurrentMonth
                                  ? "border-[var(--color-borda)] bg-[var(--color-pedra)]/60 hover:bg-[var(--color-pedra)]"
                                  : "border-[var(--color-borda)] bg-[var(--color-branco)] hover:bg-[var(--color-pedra)]/60"
                          }`}
                        >
                          <span className="sr-only">
                            {formatCivilDateLongPtBr(cell.date)}
                          </span>
                          <div className="flex w-full items-center justify-center gap-1 sm:justify-between">
                            <span
                              className={`text-xs font-bold tabular-nums sm:text-sm ${
                                cell.inCurrentMonth
                                  ? "text-[var(--color-azul-profundo)]"
                                  : "text-[var(--color-tinta-suave)]"
                              }`}
                            >
                              {cell.day}
                            </span>
                            {showLit && lit && (
                              <span
                                title={lit.summaryLabel}
                                className={`size-2 shrink-0 rounded-full border sm:size-2.5 ${LITURGICAL_DOT_CLASS[lit.color]}`}
                              />
                            )}
                          </div>

                          {/* Mobile: indicadores compactos de eventos no dia */}
                          {cellEvents.length > 0 && (
                            <div className="flex flex-wrap justify-center gap-0.5 sm:hidden">
                              {cellEvents.slice(0, 3).map((ev) => (
                                <span
                                  key={ev.id}
                                  aria-hidden="true"
                                  className="size-1.5 rounded-full bg-[var(--color-azul-mariano)]"
                                />
                              ))}
                            </div>
                          )}

                          {/* Desktop/tablet: celebração litúrgica e etiquetas de eventos */}
                          {showLit && lit && (
                            <span
                              aria-hidden="true"
                              className="hidden line-clamp-2 text-[11px] leading-tight text-[var(--color-tinta-suave)] sm:block"
                            >
                              {lit.summaryLabel}
                            </span>
                          )}

                          {singleDayEvents.slice(0, 2).map((ev) => (
                            <span
                              key={ev.id}
                              aria-hidden="true"
                              className="hidden w-full truncate rounded-none bg-[var(--color-azul-mariano)]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[var(--color-azul-profundo)] sm:block"
                            >
                              {ev.seriesName}
                            </span>
                          ))}
                        </button>
                      );
                    })}
                  </div>

                  {/* Barras contínuas para eventos de vários dias (tablet/desktop) */}
                  {multiDayBars.length > 0 && (
                    <div className="hidden grid-cols-7 gap-1 sm:grid">
                      {multiDayBars.map((bar) => (
                        <Link
                          key={`${wIdx}-${bar.event.id}`}
                          href={`/calendario/${bar.event.seriesSlug}/${bar.event.year}`}
                          style={{
                            gridColumn: `${bar.startCol + 1} / span ${bar.spanCols}`,
                          }}
                          className="truncate rounded-[var(--radius-field)] bg-[var(--color-azul-mariano)] px-2.5 py-1 text-xs font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
                        >
                          {bar.event.seriesName} {bar.event.year}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Detalhe do dia selecionado */}
      <Card>
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-title)] text-xl first-letter:uppercase text-[var(--color-azul-profundo)]">
            {formatCivilDateLongPtBr(selectedDate)}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {selectedLiturgicalDay && layers.liturgical && (
            <div className="space-y-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <LiturgicalColorBadge color={selectedLiturgicalDay.color} />
                {selectedLiturgicalDay.celebrations[0] && (
                  <Badge variant="outline">
                    {
                      LITURGICAL_RANK_LABELS[
                        selectedLiturgicalDay.celebrations[0].rank
                      ]
                    }
                  </Badge>
                )}
                {selectedLiturgicalDay.celebrations[0]?.patronal && (
                  <Badge variant="default">Festa da Padroeira</Badge>
                )}
              </div>
              <p className="font-semibold text-[var(--color-azul-profundo)]">
                {selectedLiturgicalDay.summaryLabel}
              </p>
              {selectedLiturgicalDay.celebrations[0]?.linkedEventSeries && (
                <p className="text-sm text-[var(--color-tinta-suave)]">
                  Celebração vinculada à série paroquial{" "}
                  <strong className="text-[var(--color-azul-profundo)]">
                    Novena e Festa da Padroeira
                  </strong>
                  .
                </p>
              )}
            </div>
          )}

          {selectedDayEvents.length > 0 ? (
            <ul className="space-y-2">
              {selectedDayEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] p-3"
                >
                  <div>
                    <p className="font-semibold text-[var(--color-azul-profundo)]">
                      {ev.seriesName} {ev.year}
                    </p>
                    {ev.location && (
                      <p className="text-sm text-[var(--color-tinta-suave)]">
                        {ev.location}
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/calendario/${ev.seriesSlug}/${ev.year}`}
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    Ver detalhes
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--color-tinta-suave)]">
              Nenhum evento paroquial cadastrado especificamente para este dia.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Legenda litúrgica */}
      <Card>
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-title)] text-lg text-[var(--color-azul-profundo)]">
            Legenda
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--color-tinta-suave)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[var(--color-azul-profundo)]">
              Cores litúrgicas:
            </span>
            {LITURGICAL_COLORS.map((color) => (
              <LiturgicalColorBadge key={color} color={color} size="xs" />
            ))}
          </div>
          <p className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full bg-[var(--color-azul-mariano)]"
            />
            <span>
              Toque em qualquer dia no calendário para ver as celebrações e
              eventos cadastrados.
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
