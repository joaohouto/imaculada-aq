import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarBlankIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EVENT_CATEGORIES, type EventCategory } from "@/domain/enums";
import type { CalendarEventItem } from "@/domain/events/calendar-month";
import {
  deriveOccurrenceDisplayStatus,
  findSeriesWithoutFutureEdition,
} from "@/domain/events/event-state";
import {
  formatCivilDateLongPtBr,
  toParishCivilDate,
} from "@/domain/time/civil-date";
import { getPublicAgendaBundle } from "@/server/services/event-service";
import { ParishCalendar } from "@/ui/agenda/parish-calendar";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda Paroquial",
  description:
    "Eventos anuais, festas, novenas, encontros e celebrações especiais da Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

const CATEGORY_LABELS: Record<EventCategory, string> = {
  parish: "Paroquial",
  pastoral: "Pastoral",
  diocesan: "Diocesano",
};

export default async function AgendaPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ categoria?: string }>;
}) {
  const [bundle, params] = await Promise.all([
    getPublicAgendaBundle(),
    searchParams,
  ]);
  const today = toParishCivilDate(new Date());

  const selectedCategory = EVENT_CATEGORIES.includes(
    params.categoria as EventCategory,
  )
    ? (params.categoria as EventCategory)
    : undefined;

  const filteredSeries = selectedCategory
    ? bundle.series.filter((s) => s.category === selectedCategory)
    : bundle.series;

  const seriesById = new Map(filteredSeries.map((s) => [s.id, s] as const));

  const enrichedOccurrences = bundle.occurrences
    .filter((o) => seriesById.has(o.seriesId))
    .map((occurrence) => ({
      occurrence,
      series: seriesById.get(occurrence.seriesId)!,
      displayStatus: deriveOccurrenceDisplayStatus(occurrence, today),
    }));

  const upcomingEditions = enrichedOccurrences
    .filter(
      (item) =>
        item.displayStatus === "upcoming" ||
        item.displayStatus === "to_confirm",
    )
    .sort((a, b) =>
      (a.occurrence.startDate ?? "9999-99-99").localeCompare(
        b.occurrence.startDate ?? "9999-99-99",
      ),
    );

  const completedEditions = enrichedOccurrences.filter(
    (item) => item.displayStatus === "completed",
  );

  const annualPendingSeries = findSeriesWithoutFutureEdition(
    filteredSeries,
    bundle.occurrences,
    today,
  );

  const calendarEvents: CalendarEventItem[] = enrichedOccurrences
    .filter(
      (
        item,
      ): item is typeof item & {
        occurrence: { startDate: string };
      } => Boolean(item.occurrence.startDate),
    )
    .map(({ series, occurrence, displayStatus }) => ({
      id: occurrence.id,
      seriesName: series.name,
      seriesSlug: series.slug,
      year: occurrence.year,
      category: series.category,
      startDate: occurrence.startDate,
      ...(occurrence.endDate ? { endDate: occurrence.endDate } : {}),
      ...(occurrence.startTime ? { startTime: occurrence.startTime } : {}),
      ...(occurrence.endTime ? { endTime: occurrence.endTime } : {}),
      ...(occurrence.location ? { location: occurrence.location } : {}),
      displayStatus,
    }));

  return (
    <MdxPageLayout
      title="Agenda Paroquial"
      subtitle="Acompanhe os próximos eventos da paróquia e a programação anual das festas, novenas e encontros."
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Agenda" }]}
    >
      <div className="space-y-10">
        <nav
          aria-label="Filtrar por categoria"
          className="flex flex-wrap gap-2"
        >
          <Link
            href="/agenda"
            className={`inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-4 py-2 text-sm font-semibold ${
              !selectedCategory
                ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
            }`}
          >
            Todas as categorias
          </Link>
          {EVENT_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/agenda?categoria=${category}`}
              className={`inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-4 py-2 text-sm font-semibold ${
                selectedCategory === category
                  ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                  : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              }`}
            >
              {CATEGORY_LABELS[category]}
            </Link>
          ))}
        </nav>

        <ParishCalendar today={today} events={calendarEvents} />

        <section aria-labelledby="sec-proximos" className="space-y-4">
          <h2
            id="sec-proximos"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Próximos eventos
          </h2>

          {upcomingEditions.length === 0 ? (
            <Card>
              <CardContent className="space-y-2 py-6">
                <p className="text-base text-[var(--color-tinta-suave)]">
                  Ainda não há datas confirmadas cadastradas para os próximos
                  meses. Confira abaixo os eventos que acontecem todo ano ou
                  fale com a{" "}
                  <Link
                    href="/contato"
                    className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    secretaria paroquial
                  </Link>
                  .
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {upcomingEditions.map(({ series, occurrence, displayStatus }) => (
                <Card
                  key={occurrence.id}
                  className="flex flex-col justify-between"
                >
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">
                        {displayStatus === "to_confirm"
                          ? "Data a confirmar"
                          : "Confirmado"}
                      </Badge>
                      <Badge variant="outline">
                        {CATEGORY_LABELS[series.category]}
                      </Badge>
                    </div>
                    <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                      {series.name} {occurrence.year}
                    </CardTitle>
                    <CardDescription className="text-base text-[var(--color-tinta)]">
                      {occurrence.startDate ? (
                        <span className="inline-block first-letter:uppercase">
                          {formatCivilDateLongPtBr(occurrence.startDate)}
                          {occurrence.endDate &&
                          occurrence.endDate !== occurrence.startDate
                            ? ` a ${formatCivilDateLongPtBr(occurrence.endDate)}`
                            : ""}
                        </span>
                      ) : (
                        "Data a confirmar"
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link
                      href={`/agenda/${series.slug}/${occurrence.year}`}
                      className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                    >
                      Ver detalhes da edição
                      <ArrowRightIcon
                        aria-hidden="true"
                        weight="light"
                        className="size-4"
                      />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {annualPendingSeries.length > 0 && (
          <section aria-labelledby="sec-anuais" className="space-y-4">
            <h2
              id="sec-anuais"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Acontece todo ano
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {annualPendingSeries.map((series) => (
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
                        weight="light"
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

        {completedEditions.length > 0 && (
          <section aria-labelledby="sec-realizados" className="space-y-4">
            <h2
              id="sec-realizados"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Edições realizadas
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {completedEditions.map(({ series, occurrence }) => (
                <Card key={occurrence.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">Realizado</Badge>
                    </div>
                    <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                      {series.name} {occurrence.year}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Link
                      href={`/agenda/${series.slug}/${occurrence.year}`}
                      className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                    >
                      Relembrar edição
                      <ArrowRightIcon
                        aria-hidden="true"
                        weight="light"
                        className="size-4"
                      />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </MdxPageLayout>
  );
}
