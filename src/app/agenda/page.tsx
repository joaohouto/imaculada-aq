import type { Metadata } from "next";
import type { CalendarEventItem } from "@/domain/events/calendar-month";
import {
  deriveOccurrenceDisplayStatus,
  findSeriesWithoutFutureEdition,
} from "@/domain/events/event-state";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { getPublicAgendaBundle } from "@/server/services/event-service";
import { AgendaExplorer } from "@/ui/agenda/agenda-explorer";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda Paroquial",
  description:
    "Eventos anuais, festas, novenas, calendário litúrgico e celebrações da Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

export default async function AgendaPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ano?: string }>;
}) {
  const [bundle, params] = await Promise.all([
    getPublicAgendaBundle(),
    searchParams,
  ]);
  const today = toParishCivilDate(new Date());

  const seriesById = new Map(bundle.series.map((s) => [s.id, s] as const));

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
    )
    .map(({ occurrence, series, displayStatus }) => ({
      id: occurrence.id,
      seriesName: series.name,
      seriesSlug: series.slug,
      year: occurrence.year,
      category: series.category,
      ...(occurrence.startDate ? { startDate: occurrence.startDate } : {}),
      ...(occurrence.endDate ? { endDate: occurrence.endDate } : {}),
      displayStatus,
    }));

  const completedEditions = enrichedOccurrences.filter(
    (item) => item.displayStatus === "completed",
  );

  const archivedYears = Array.from(
    new Set(completedEditions.map((item) => item.occurrence.year)),
  ).sort((a, b) => b - a);

  const requestedYear =
    params.ano && /^\d{4}$/.test(params.ano) ? Number(params.ano) : undefined;

  const archiveItems =
    requestedYear !== undefined
      ? completedEditions
          .filter((item) => item.occurrence.year === requestedYear)
          .map(({ occurrence, series, displayStatus }) => ({
            id: occurrence.id,
            seriesName: series.name,
            seriesSlug: series.slug,
            year: occurrence.year,
            category: series.category,
            ...(occurrence.startDate
              ? { startDate: occurrence.startDate }
              : {}),
            ...(occurrence.endDate ? { endDate: occurrence.endDate } : {}),
            displayStatus,
          }))
      : [];

  const annualPendingSeries = findSeriesWithoutFutureEdition(
    bundle.series,
    bundle.occurrences,
    today,
  ).map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    category: s.category,
    ...(s.typicalMonth ? { typicalMonth: s.typicalMonth } : {}),
    ...(s.description ? { description: s.description } : {}),
  }));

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
      subtitle="Próximos eventos da paróquia, calendário litúrgico e programação anual das festas, novenas e encontros."
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Agenda" }]}
    >
      <AgendaExplorer
        today={today}
        upcoming={upcomingEditions}
        annualPending={annualPendingSeries}
        calendarEvents={calendarEvents}
        archivedYears={archivedYears}
        {...(requestedYear !== undefined
          ? { selectedArchiveYear: requestedYear, archiveItems }
          : {})}
      />
    </MdxPageLayout>
  );
}
