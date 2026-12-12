"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarBlankIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ClockIcon,
  MapPinIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { EventCategory } from "@/domain/enums";
import {
  buildMonthCalendarGrid,
  formatMonthYearPtBr,
  getEventsInMonth,
  getEventsOnDate,
  parseCivilYearMonth,
  shiftMonth,
  type CalendarEventItem,
} from "@/domain/events/calendar-month";
import {
  formatCivilDateLongPtBr,
  formatTimePtBr,
} from "@/domain/time/civil-date";

const WEEKDAY_SHORT = [
  "Dom",
  "Seg",
  "Ter",
  "Qua",
  "Qui",
  "Sex",
  "Sáb",
] as const;

const CATEGORY_LABELS: Record<EventCategory, string> = {
  parish: "Paroquial",
  pastoral: "Pastoral",
  diocesan: "Diocesano",
};

const CATEGORY_DOT_CLASS: Record<EventCategory, string> = {
  parish: "bg-[var(--color-azul-mariano)]",
  pastoral: "bg-[var(--color-dourado)]",
  diocesan: "bg-[var(--color-azul-profundo)]",
};

const CATEGORY_PILL_CLASS: Record<EventCategory, string> = {
  parish:
    "bg-[var(--color-azul-mariano)]/12 text-[var(--color-azul-profundo)] border-[var(--color-azul-mariano)]/25",
  pastoral:
    "bg-[var(--color-ouro-claro)]/45 text-[var(--color-azul-profundo)] border-[var(--color-dourado)]/50",
  diocesan:
    "bg-[var(--color-pedra)] text-[var(--color-azul-profundo)] border-[var(--color-borda)]",
};

export interface ParishCalendarProps {
  readonly today: string; // YYYY-MM-DD
  readonly events: readonly CalendarEventItem[];
}

export function ParishCalendar({ today, events }: ParishCalendarProps) {
  const initial = parseCivilYearMonth(today);
  const [view, setView] = React.useState(initial);
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null);

  const cells = React.useMemo(
    () => buildMonthCalendarGrid(view.year, view.monthIndex),
    [view.year, view.monthIndex],
  );

  const monthEvents = React.useMemo(
    () => getEventsInMonth(view.year, view.monthIndex, events),
    [view.year, view.monthIndex, events],
  );

  const selectedDayEvents = React.useMemo(
    () => (selectedDate ? getEventsOnDate(selectedDate, events) : []),
    [selectedDate, events],
  );

  const isViewingCurrentMonth =
    view.year === initial.year && view.monthIndex === initial.monthIndex;

  function handleStepMonth(delta: number) {
    setView((prev) => shiftMonth(prev.year, prev.monthIndex, delta));
    setSelectedDate(null);
  }

  function handleGoToday() {
    setView(initial);
    setSelectedDate(today);
  }

  const listedEvents = selectedDate ? selectedDayEvents : monthEvents;

  return (
    <section aria-labelledby="sec-calendario-mensal" className="space-y-4">
      <Card>
        <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle
              id="sec-calendario-mensal"
              className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)] sm:text-2xl"
            >
              <CalendarBlankIcon
                aria-hidden="true"
                weight="light"
                className="size-6 shrink-0 text-[var(--color-azul-mariano)]"
              />
              <span className="inline-block first-letter:uppercase">
                {formatMonthYearPtBr(view.year, view.monthIndex)}
              </span>
            </CardTitle>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Mês anterior"
                onClick={() => handleStepMonth(-1)}
                className="min-h-11 min-w-11 bg-[var(--color-branco)]"
              >
                <CaretLeftIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5"
                />
              </Button>

              <Button
                type="button"
                variant={isViewingCurrentMonth ? "secondary" : "outline"}
                size="sm"
                onClick={handleGoToday}
                className="min-h-11 bg-[var(--color-branco)] px-3.5"
              >
                Hoje
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Próximo mês"
                onClick={() => handleStepMonth(1)}
                className="min-h-11 min-w-11 bg-[var(--color-branco)]"
              >
                <CaretRightIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5"
                />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          {/* Cabeçalho dos dias da semana */}
          <div className="overflow-hidden rounded-[var(--radius-field)] border border-[var(--color-borda)]">
            <div className="grid grid-cols-7 border-b border-[var(--color-borda)] bg-[var(--color-marfim)] text-center text-xs font-semibold uppercase tracking-wider text-[var(--color-tinta-suave)]">
              {WEEKDAY_SHORT.map((day) => (
                <div key={day} className="py-2.5">
                  {day}
                </div>
              ))}
            </div>

            {/* Grade mensal */}
            <div className="grid grid-cols-7 divide-x divide-y divide-[var(--color-borda)] bg-[var(--color-branco)]">
              {cells.map((cell) => {
                const dayEvents = getEventsOnDate(cell.date, events);
                const isToday = cell.date === today;
                const isSelected = cell.date === selectedDate;
                const ariaDesc =
                  dayEvents.length === 0
                    ? `${formatCivilDateLongPtBr(cell.date)}, sem eventos`
                    : `${formatCivilDateLongPtBr(cell.date)}, ${dayEvents.length} ${dayEvents.length === 1 ? "evento" : "eventos"}`;

                return (
                  <button
                    key={cell.date}
                    type="button"
                    aria-label={ariaDesc}
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (!cell.inCurrentMonth) {
                        const target = parseCivilYearMonth(cell.date);
                        setView(target);
                      }
                      setSelectedDate((prev) =>
                        prev === cell.date ? null : cell.date,
                      );
                    }}
                    className={`flex min-h-14 flex-col items-center justify-start gap-1 p-1.5 text-left transition-colors sm:min-h-24 sm:items-stretch sm:p-2 ${
                      isSelected
                        ? "bg-[var(--color-azul-mariano)]/10 ring-2 ring-inset ring-[var(--color-azul-mariano)]"
                        : cell.inCurrentMonth
                          ? "bg-[var(--color-branco)] hover:bg-[var(--color-marfim)]"
                          : "bg-[var(--color-pedra)]/45 text-[var(--color-tinta-suave)]/70 hover:bg-[var(--color-pedra)]/75"
                    }`}
                  >
                    <span
                      className={`inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
                        isToday
                          ? "bg-[var(--color-azul-profundo)] text-[var(--color-branco)] ring-2 ring-[var(--color-dourado)]"
                          : cell.inCurrentMonth
                            ? "text-[var(--color-azul-profundo)]"
                            : "text-[var(--color-tinta-suave)]"
                      }`}
                    >
                      {cell.day}
                    </span>

                    {/* Mobile: pontos coloridos */}
                    {dayEvents.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-1 sm:hidden">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <span
                            key={ev.id}
                            aria-hidden="true"
                            className={`size-1.5 rounded-full ${CATEGORY_DOT_CLASS[ev.category]}`}
                          />
                        ))}
                      </div>
                    )}

                    {/* Desktop: etiquetas compactas dos eventos */}
                    {dayEvents.length > 0 && (
                      <div className="hidden w-full flex-col gap-1 sm:flex">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <span
                            key={ev.id}
                            className={`truncate rounded border px-1.5 py-0.5 text-[11px] leading-tight font-semibold ${CATEGORY_PILL_CLASS[ev.category]}`}
                          >
                            {ev.seriesName}
                          </span>
                        ))}
                        {dayEvents.length > 2 && (
                          <span className="px-1 text-[11px] font-semibold text-[var(--color-tinta-suave)]">
                            +{dayEvents.length - 2} mais
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legenda de categorias */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-tinta-suave)]">
            <div className="flex flex-wrap items-center gap-4">
              {(["parish", "pastoral", "diocesan"] as const).map((cat) => (
                <span key={cat} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`size-2.5 rounded-full ${CATEGORY_DOT_CLASS[cat]}`}
                  />
                  {CATEGORY_LABELS[cat]}
                </span>
              ))}
            </div>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
              >
                Ver todo o mês
              </button>
            )}
          </div>

          {/* Lista de eventos do dia selecionado ou do mês em exibição */}
          <div className="space-y-3 border-t border-[var(--color-borda)] pt-5">
            <h3 className="font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)]">
              {selectedDate ? (
                <span className="inline-block first-letter:uppercase">
                  {formatCivilDateLongPtBr(selectedDate)}
                </span>
              ) : (
                <>
                  Eventos em{" "}
                  <span className="inline-block">
                    {formatMonthYearPtBr(view.year, view.monthIndex)}
                  </span>
                </>
              )}
            </h3>

            {listedEvents.length === 0 ? (
              <p className="text-base text-[var(--color-tinta-suave)]">
                {selectedDate
                  ? "Nenhum evento cadastrado para este dia."
                  : "Nenhum evento com data definida neste mês. Navegue pelos meses acima ou veja abaixo os eventos anuais."}
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-borda)] rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-marfim)]">
                {listedEvents.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">
                          {CATEGORY_LABELS[ev.category]}
                        </Badge>
                        {ev.displayStatus === "to_confirm" && (
                          <Badge variant="secondary">Data a confirmar</Badge>
                        )}
                        {ev.displayStatus === "completed" && (
                          <Badge variant="outline">Realizado</Badge>
                        )}
                      </div>
                      <p className="font-[family-name:var(--font-title)] text-base font-semibold text-[var(--color-azul-profundo)]">
                        {ev.seriesName} {ev.year}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--color-tinta-suave)]">
                        <span className="inline-block first-letter:uppercase">
                          {formatCivilDateLongPtBr(ev.startDate)}
                          {ev.endDate && ev.endDate !== ev.startDate
                            ? ` a ${formatCivilDateLongPtBr(ev.endDate)}`
                            : ""}
                        </span>
                        {ev.startTime && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <ClockIcon
                              aria-hidden="true"
                              weight="light"
                              className="size-4"
                            />
                            {formatTimePtBr(ev.startTime)}
                            {ev.endTime
                              ? ` às ${formatTimePtBr(ev.endTime)}`
                              : ""}
                          </span>
                        )}
                        {ev.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPinIcon
                              aria-hidden="true"
                              weight="light"
                              className="size-4"
                            />
                            {ev.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/agenda/${ev.seriesSlug}/${ev.year}`}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
                    >
                      Ver detalhes
                      <ArrowRightIcon
                        aria-hidden="true"
                        weight="light"
                        className="size-4"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
