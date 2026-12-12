"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarBlankIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ListBulletsIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { EventCategory } from "@/domain/enums";
import {
  buildMonthCalendarGrid,
  getEventsOnDate,
  formatMonthYearPtBr,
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

const CATEGORY_LABELS: Record<EventCategory, string> = {
  parish: "Paroquial",
  pastoral: "Pastoral",
  diocesan: "Diocesano",
};

const LITURGICAL_DOT_CLASS: Record<LiturgicalColor, string> = {
  green: "bg-[var(--lit-green)] border-[var(--lit-green)]",
  violet: "bg-[var(--lit-violet)] border-[var(--lit-violet)]",
  white: "bg-[var(--lit-white)] border-[var(--color-azul-profundo)]/60",
  red: "bg-[var(--lit-red)] border-[var(--lit-red)]",
  rose: "bg-[var(--lit-rose)] border-[var(--lit-rose)]",
  gold: "bg-[var(--lit-gold)] border-[var(--lit-gold)]",
};

export interface UpcomingAgendaCard {
  readonly id: string;
  readonly seriesName: string;
  readonly seriesSlug: string;
  readonly year: number;
  readonly category: EventCategory;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly displayStatus: "upcoming" | "to_confirm" | "completed" | "cancelled";
}

export interface AnnualPendingCard {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly category: EventCategory;
  readonly typicalMonth?: string;
  readonly description?: string;
}

export interface AgendaExplorerProps {
  readonly today: string;
  readonly upcoming: readonly UpcomingAgendaCard[];
  readonly annualPending: readonly AnnualPendingCard[];
  readonly calendarEvents: readonly CalendarEventItem[];
  readonly archivedYears: readonly number[];
  readonly selectedArchiveYear?: number;
  readonly archiveItems?: readonly UpcomingAgendaCard[];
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

export function AgendaExplorer({
  today,
  upcoming,
  annualPending,
  calendarEvents,
  archivedYears,
  selectedArchiveYear,
  archiveItems = [],
}: AgendaExplorerProps) {
  const [activeTab, setActiveTab] = React.useState<"list" | "calendar">("list");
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

  const filteredUpcoming = React.useMemo(
    () => upcoming.filter((item) => layers[item.category]),
    [upcoming, layers],
  );

  const filteredAnnual = React.useMemo(
    () => annualPending.filter((item) => layers[item.category]),
    [annualPending, layers],
  );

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

  // Se o usuário estiver consultando o arquivo de um ano anterior (/agenda?ano=AAAA)
  if (selectedArchiveYear !== undefined) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]">
            Arquivo da agenda · {selectedArchiveYear}
          </h2>
          <Link
            href="/agenda"
            className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 text-sm font-semibold text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
          >
            Voltar para agenda atual
          </Link>
        </div>

        {archiveItems.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-base text-[var(--color-tinta-suave)]">
              Nenhuma edição realizada registrada em {selectedArchiveYear}.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {archiveItems.map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">Realizado</Badge>
                    <Badge variant="secondary">
                      {CATEGORY_LABELS[item.category]}
                    </Badge>
                  </div>
                  <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                    {item.seriesName} {item.year}
                  </CardTitle>
                  {item.startDate && (
                    <CardDescription className="first-letter:uppercase">
                      {formatCivilDateLongPtBr(item.startDate)}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <Link
                    href={`/agenda/${item.seriesSlug}/${item.year}`}
                    className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    Relembrar edição
                    <ArrowRightIcon
                      aria-hidden="true"
                      weight="regular"
                      className="size-4"
                    />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Controles de abas (Lista primeiro; Calendário apenas no desktop >= md) e camadas */}
      <div className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Modo de visualização da agenda"
            className="inline-flex gap-1.5 rounded-[var(--radius-pill)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "list"}
              onClick={() => setActiveTab("list")}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] px-4 text-sm font-semibold transition-colors ${
                activeTab === "list"
                  ? "bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                  : "text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              }`}
            >
              <ListBulletsIcon
                aria-hidden="true"
                weight="regular"
                className="size-4"
              />
              Lista
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "calendar"}
              onClick={() => setActiveTab("calendar")}
              className={`hidden min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] px-4 text-sm font-semibold transition-colors md:inline-flex ${
                activeTab === "calendar"
                  ? "bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                  : "text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              }`}
            >
              <CalendarBlankIcon
                aria-hidden="true"
                weight="regular"
                className="size-4"
              />
              Calendário mensal
            </button>
          </div>

          <div
            role="group"
            aria-label="Camadas da agenda"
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
      </div>

      {/* VISÃO LISTA (sempre no celular; padrão no desktop) */}
      <div className={activeTab === "calendar" ? "md:hidden" : "space-y-10"}>
        <section aria-labelledby="sec-proximos" className="space-y-4">
          <h2
            id="sec-proximos"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Próximos eventos
          </h2>

          {filteredUpcoming.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-base text-[var(--color-tinta-suave)]">
                Ainda não há datas confirmadas cadastradas para os próximos
                meses nas camadas selecionadas. Confira abaixo os eventos anuais
                com data a confirmar ou fale com a{" "}
                <Link
                  href="/contato"
                  className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  secretaria paroquial
                </Link>
                .
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredUpcoming.map((item) => (
                <Card key={item.id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">
                        {item.displayStatus === "to_confirm"
                          ? "Data a confirmar"
                          : "Confirmado"}
                      </Badge>
                      <Badge variant="outline">
                        {CATEGORY_LABELS[item.category]}
                      </Badge>
                    </div>
                    <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                      {item.seriesName} {item.year}
                    </CardTitle>
                    <CardDescription className="text-base text-[var(--color-tinta)]">
                      {item.startDate ? (
                        <span className="inline-block first-letter:uppercase">
                          {formatCivilDateLongPtBr(item.startDate)}
                          {item.endDate && item.endDate !== item.startDate
                            ? ` a ${formatCivilDateLongPtBr(item.endDate)}`
                            : ""}
                        </span>
                      ) : (
                        "Data a confirmar"
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link
                      href={`/agenda/${item.seriesSlug}/${item.year}`}
                      className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                    >
                      Ver detalhes da edição
                      <ArrowRightIcon
                        aria-hidden="true"
                        weight="regular"
                        className="size-4"
                      />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {filteredAnnual.length > 0 && (
          <section aria-labelledby="sec-anuais" className="space-y-4">
            <h2
              id="sec-anuais"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Acontece todo ano
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredAnnual.map((series) => (
                <Card key={series.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">Data a confirmar</Badge>
                      {series.typicalMonth && (
                        <Badge variant="outline">
                          Costuma ocorrer em {series.typicalMonth}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                      <CalendarBlankIcon
                        aria-hidden="true"
                        weight="regular"
                        className="size-5 shrink-0"
                      />
                      {series.name}
                    </CardTitle>
                  </CardHeader>
                  {series.description && (
                    <CardContent>
                      <p className="text-base text-[var(--color-tinta-suave)]">
                        {series.description}
                      </p>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* VISÃO CALENDÁRIO MENSAL (somente desktop >= md) */}
      {activeTab === "calendar" && (
        <div className="hidden space-y-6 md:block">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
              <div className="flex items-center gap-2">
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
                <h2 className="min-w-44 text-center font-[family-name:var(--font-title)] text-xl font-semibold first-letter:uppercase text-[var(--color-azul-profundo)]">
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

            <CardContent className="space-y-3 pt-4">
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-[var(--color-tinta-suave)]">
                {WEEKDAY_HEADERS.map((wd) => (
                  <div key={wd} className="py-1">
                    {wd}
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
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
                              onClick={() => setSelectedDate(cell.date)}
                              className={`flex min-h-24 cursor-pointer flex-col items-start gap-1 rounded-[var(--radius-field)] border p-2 text-left transition-colors ${
                                isSelected
                                  ? "border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] ring-2 ring-[var(--color-azul-mariano)]/30"
                                  : isToday
                                    ? "border-[var(--color-dourado)] bg-[var(--color-marfim)]"
                                    : "border-[var(--color-borda)] bg-[var(--color-branco)] hover:bg-[var(--color-pedra)]/60"
                              } ${!cell.inCurrentMonth ? "opacity-45" : ""}`}
                            >
                              <div className="flex w-full items-center justify-between">
                                <span className="text-sm font-bold tabular-nums text-[var(--color-azul-profundo)]">
                                  {cell.day}
                                </span>
                                {showLit && lit && (
                                  <span
                                    title={`${lit.summaryLabel}`}
                                    className={`size-2.5 rounded-full border ${LITURGICAL_DOT_CLASS[lit.color]}`}
                                  />
                                )}
                              </div>

                              {showLit && lit && (
                                <span className="line-clamp-2 text-[11px] leading-tight text-[var(--color-tinta-suave)]">
                                  {lit.summaryLabel}
                                </span>
                              )}

                              {singleDayEvents.slice(0, 2).map((ev) => (
                                <span
                                  key={ev.id}
                                  className="w-full truncate rounded bg-[var(--color-azul-mariano)]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[var(--color-azul-profundo)]"
                                >
                                  {ev.seriesName}
                                </span>
                              ))}
                            </button>
                          );
                        })}
                      </div>

                      {/* Barras contínuas para eventos de vários dias (E12-8) */}
                      {multiDayBars.length > 0 && (
                        <div className="grid grid-cols-7 gap-1">
                          {multiDayBars.map((bar) => (
                            <Link
                              key={`${wIdx}-${bar.event.id}`}
                              href={`/agenda/${bar.event.seriesSlug}/${bar.event.year}`}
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
                        href={`/agenda/${ev.seriesSlug}/${ev.year}`}
                        className="text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                      >
                        Ver detalhes
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--color-tinta-suave)]">
                  Nenhum evento paroquial cadastrado especificamente para este
                  dia.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Legenda litúrgica e de status (E12-8) */}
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
          <p>
            <strong className="text-[var(--color-azul-profundo)]">
              Data a confirmar:
            </strong>{" "}
            eventos anuais cuja edição do próximo ano ainda aguarda definição
            oficial de datas pela paróquia.
          </p>
        </CardContent>
      </Card>

      {/* Arquivo por ano (E12-8: edições realizadas saem da tela principal e vão para /agenda?ano=AAAA) */}
      {archivedYears.length > 0 && (
        <section
          aria-labelledby="sec-arquivo-anos"
          className="flex flex-wrap items-center gap-3 border-t border-[var(--color-borda)] pt-6"
        >
          <h2
            id="sec-arquivo-anos"
            className="text-sm font-semibold uppercase tracking-wide text-[var(--color-tinta-suave)]"
          >
            Arquivo de edições realizadas:
          </h2>
          {archivedYears.map((yr) => (
            <Link
              key={yr}
              href={`/agenda?ano=${yr}`}
              className="inline-flex min-h-10 items-center rounded-[var(--radius-pill)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-4 text-sm font-semibold text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
            >
              Agenda {yr}
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
