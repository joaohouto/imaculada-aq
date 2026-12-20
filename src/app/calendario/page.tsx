import type { Metadata } from "next";
import type { CalendarEventItem } from "@/domain/events/calendar-month";
import { deriveOccurrenceDisplayStatus } from "@/domain/events/event-state";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { getPublicAgendaBundle } from "@/server/services/event-service";
import { AgendaExplorer } from "@/ui/agenda/agenda-explorer";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Calendário",
  description:
    "Calendário de festas, novenas, eventos, celebrações litúrgicas da Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

export default async function CalendarioPage() {
  const bundle = await getPublicAgendaBundle();
  const today = toParishCivilDate(new Date());

  const seriesById = new Map(bundle.series.map((s) => [s.id, s] as const));

  const calendarEvents: CalendarEventItem[] = bundle.occurrences
    .filter((o) => seriesById.has(o.seriesId) && Boolean(o.startDate))
    .map((occurrence) => {
      const series = seriesById.get(occurrence.seriesId)!;
      const displayStatus = deriveOccurrenceDisplayStatus(occurrence, today);
      return {
        id: occurrence.id,
        seriesName: series.name,
        seriesSlug: series.slug,
        year: occurrence.year,
        category: series.category,
        startDate: occurrence.startDate!,
        ...(occurrence.endDate ? { endDate: occurrence.endDate } : {}),
        ...(occurrence.startTime ? { startTime: occurrence.startTime } : {}),
        ...(occurrence.endTime ? { endTime: occurrence.endTime } : {}),
        ...(occurrence.location ? { location: occurrence.location } : {}),
        displayStatus,
      };
    });

  return (
    <MdxPageLayout
      title="Calendário"
      subtitle="Acompanhe mês a mês o calendário litúrgico, festas, novenas e celebrações da paróquia."
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Calendário" }]}
    >
      <AgendaExplorer today={today} calendarEvents={calendarEvents} />
    </MdxPageLayout>
  );
}
