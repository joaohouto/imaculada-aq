import type { Metadata } from "next";
import Link from "next/link";
import { CalendarStarIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SCHEDULE_ENTRY_TYPES, type ScheduleEntryType } from "@/domain/enums";
import { getLiturgicalDay } from "@/domain/liturgy/resolve";
import {
  findNextScheduledDay,
  resolveSchedule,
} from "@/domain/schedule/resolve-schedule";
import {
  addDaysToCivilDate,
  formatTimePtBr,
  isValidCivilDate,
  timeOfDayToMinutes,
  toParishCivilDate,
} from "@/domain/time/civil-date";
import { getPublicScheduleBundle } from "@/server/services/schedule-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { ScheduleToday } from "@/ui/schedule/schedule-today";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Horários de Missas, Confissões e Secretaria",
  description:
    "Consulte os horários de missas, confissões, atendimento da secretaria paroquial e visitação na Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

const TYPE_TITLES: Record<ScheduleEntryType, string> = {
  mass: "Missas",
  confession: "Confissões",
  office: "Secretaria paroquial",
  visit: "Visitação",
  adoration: "Adoração",
};

const WEEKDAY_LABELS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;

function resolveTodayDate(queryDate?: string): string {
  if (
    queryDate &&
    process.env.NODE_ENV !== "production" &&
    process.env.E2E_FAKE_AUTH === "true" &&
    isValidCivilDate(queryDate)
  ) {
    return queryDate;
  }
  return toParishCivilDate(new Date());
}

export default async function HorariosPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ comunidade?: string; data?: string }>;
}) {
  const [bundle, params] = await Promise.all([
    getPublicScheduleBundle(),
    searchParams,
  ]);

  const today = resolveTodayDate(params.data);
  const horizon14Days = addDaysToCivilDate(today, 14);

  const selectedCommunity = params.comunidade
    ? bundle.communities.find((c) => c.slug === params.comunidade)
    : undefined;

  const filteredEntries = selectedCommunity
    ? bundle.entries.filter((e) => e.communityId === selectedCommunity.id)
    : bundle.entries;

  const filteredExceptions = selectedCommunity
    ? bundle.exceptions.filter(
        (ex) =>
          !ex.scope.communityId ||
          ex.scope.communityId === selectedCommunity.id,
      )
    : bundle.exceptions;

  const communityNames = new Map(
    bundle.communities.map((c) => [c.id, c.name] as const),
  );

  const todayItems = resolveSchedule(
    today,
    filteredEntries,
    filteredExceptions,
  );
  const liturgicalToday = getLiturgicalDay(today);
  const nextScheduledDay =
    todayItems.length === 0
      ? findNextScheduledDay(today, filteredEntries, filteredExceptions)
      : null;

  const highlightedExceptions = filteredExceptions.filter(
    (ex) => ex.endDate >= today && ex.startDate <= horizon14Days,
  );

  const formattedUpdatedAt = bundle.lastUpdatedAt
    ? new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Campo_Grande",
        dateStyle: "long",
      }).format(bundle.lastUpdatedAt)
    : null;

  return (
    <MdxPageLayout
      title="Horários"
      subtitle="Missas, confissões, secretaria paroquial e visitação. Horários especiais de festas e feriados aparecem em destaque automaticamente."
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Horários" }]}
    >
      <div className="space-y-8">
        {bundle.communities.length > 1 && (
          <nav
            aria-label="Filtrar por comunidade"
            className="flex flex-wrap gap-2"
          >
            <Link
              href="/horarios"
              className={`inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-4 py-2 text-sm font-semibold ${
                !selectedCommunity
                  ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                  : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              }`}
            >
              Todas as comunidades
            </Link>
            {bundle.communities.map((community) => (
              <Link
                key={community.id}
                href={`/horarios?comunidade=${community.slug}`}
                className={`inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-4 py-2 text-sm font-semibold ${
                  selectedCommunity?.id === community.id
                    ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                    : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
                }`}
              >
                {community.name}
              </Link>
            ))}
          </nav>
        )}

        {highlightedExceptions.length > 0 && (
          <aside
            aria-label="Horários especiais ativos ou próximos"
            className="space-y-3 rounded-[var(--radius-card)] border-2 border-[var(--color-dourado)] bg-[var(--color-pedra)] p-5"
          >
            <h2 className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-azul-profundo)]">
              <CalendarStarIcon
                aria-hidden="true"
                weight="light"
                className="size-5 text-[var(--color-azul-mariano)]"
              />
              Horários especiais no período
            </h2>
            <ul className="space-y-2">
              {highlightedExceptions.map((ex) => (
                <li
                  key={ex.id}
                  className="rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {ex.title}
                    </span>
                    <Badge variant="secondary">
                      {ex.startDate} a {ex.endDate}
                    </Badge>
                  </div>
                  {ex.note && (
                    <p className="mt-1 text-sm text-[var(--color-tinta-suave)]">
                      {ex.note}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </aside>
        )}

        <ScheduleToday
          date={today}
          items={todayItems}
          communityNames={communityNames}
          nextDay={nextScheduledDay}
          liturgicalDay={liturgicalToday}
        />

        <div className="space-y-6">
          <h2 className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]">
            Programação regular da semana
          </h2>

          {SCHEDULE_ENTRY_TYPES.map((type) => {
            const entriesOfType = filteredEntries
              .filter((e) => e.type === type)
              .map((e) => ({
                ...e,
                slots: [...e.slots].sort(
                  (a, b) =>
                    timeOfDayToMinutes(a.start) - timeOfDayToMinutes(b.start),
                ),
              }))
              .sort((a, b) => {
                if (a.weekday !== b.weekday) return a.weekday - b.weekday;
                const aMin = a.slots[0]
                  ? timeOfDayToMinutes(a.slots[0].start)
                  : Number.MAX_SAFE_INTEGER;
                const bMin = b.slots[0]
                  ? timeOfDayToMinutes(b.slots[0].start)
                  : Number.MAX_SAFE_INTEGER;
                return aMin - bMin;
              });
            const showWhenEmpty =
              !selectedCommunity &&
              (type === "mass" ||
                type === "confession" ||
                type === "office" ||
                type === "visit");
            if (entriesOfType.length === 0 && !showWhenEmpty) {
              return null;
            }

            return (
              <Card key={type}>
                <CardHeader>
                  <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                    {TYPE_TITLES[type]}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {entriesOfType.length === 0 ? (
                    <p className="text-sm text-[var(--color-tinta-suave)]">
                      Horários de {TYPE_TITLES[type].toLowerCase()} em
                      confirmação junto à secretaria paroquial.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--color-borda)]">
                      {entriesOfType.map((entry) => {
                        const hasAdorationTag = entry.tags.includes(
                          "adoration_after_communion",
                        );
                        return (
                          <li
                            key={entry.id}
                            className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                          >
                            <div>
                              <span className="font-semibold text-[var(--color-azul-profundo)]">
                                {WEEKDAY_LABELS[entry.weekday]}
                              </span>
                              <span className="ml-2 text-sm text-[var(--color-tinta-suave)]">
                                ·{" "}
                                {communityNames.get(entry.communityId) ??
                                  "Igreja Matriz"}
                              </span>
                              {hasAdorationTag && (
                                <p className="text-sm text-[var(--color-tinta-suave)]">
                                  Missa do Santíssimo, com adoração após a
                                  comunhão
                                </p>
                              )}
                              {entry.note && (
                                <p className="text-sm text-[var(--color-tinta-suave)]">
                                  {entry.note}
                                </p>
                              )}
                            </div>
                            <span className="font-bold tabular-nums text-[var(--color-tinta)]">
                              {entry.slots
                                .map((s) =>
                                  s.end
                                    ? `${formatTimePtBr(s.start)} às ${formatTimePtBr(s.end)}`
                                    : formatTimePtBr(s.start),
                                )
                                .join(" · ")}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {formattedUpdatedAt && (
          <p className="text-sm text-[var(--color-tinta-suave)]">
            Atualizado em {formattedUpdatedAt}.
          </p>
        )}
      </div>
    </MdxPageLayout>
  );
}
