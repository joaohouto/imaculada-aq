import type { Metadata } from "next";
import { CalendarStarIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { SCHEDULE_ENTRY_TYPES } from "@/domain/enums";
import { getLiturgicalDay } from "@/domain/liturgy/resolve";
import {
  groupScheduleEntriesForDisplay,
  shortenCommunityAddress,
} from "@/domain/schedule/group-schedule-rows";
import {
  addDaysToCivilDate,
  formatCivilDateLongPtBr,
  isValidCivilDate,
  toParishCivilDate,
  weekdayOfCivilDate,
} from "@/domain/time/civil-date";
import { getPublicScheduleBundle } from "@/server/services/schedule-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { LiturgicalColorBadge } from "@/ui/liturgy/liturgical-color-badge";
import {
  CommunitySchedulesList,
  type CommunityScheduleGroupView,
} from "@/ui/schedule/community-schedules-list";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Horários",
  description:
    "Missas, confissões e atendimento da secretaria na Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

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

function buildCommunityView(
  id: string,
  name: string,
  slug: string,
  address: string | undefined,
  entries: Awaited<ReturnType<typeof getPublicScheduleBundle>>["entries"],
): CommunityScheduleGroupView {
  const isMatriz = slug === "matriz" || /matriz/i.test(name);
  const sections = SCHEDULE_ENTRY_TYPES.map((type) => ({
    type,
    rows: groupScheduleEntriesForDisplay(
      entries.filter((e) => e.type === type),
    ),
  })).filter((sec) => sec.rows.length > 0);

  const sundayMassRow = sections
    .find((s) => s.type === "mass")
    ?.rows.find((r) => r.weekdays.includes(0));

  return {
    id,
    name,
    slug,
    shortAddress: shortenCommunityAddress(address),
    isMatriz,
    hasSundayMass: Boolean(sundayMassRow),
    ...(sundayMassRow ? { sundaySummary: sundayMassRow.formattedTime } : {}),
    sections,
  };
}

export default async function HorariosPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ data?: string }>;
}) {
  const [bundle, params] = await Promise.all([
    getPublicScheduleBundle(),
    searchParams,
  ]);

  const today = resolveTodayDate(params.data);
  const todayWeekday = weekdayOfCivilDate(today);
  const horizon14Days = addDaysToCivilDate(today, 14);
  const liturgicalToday = getLiturgicalDay(today);

  const highlightedExceptions = bundle.exceptions.filter(
    (ex) => ex.endDate >= today && ex.startDate <= horizon14Days,
  );

  // Matriz primeiro, demais comunidades em ordem alfabética
  const sortedCommunities = [...bundle.communities].sort((a, b) => {
    const aIsMatriz = a.slug === "matriz" || /matriz/i.test(a.name);
    const bIsMatriz = b.slug === "matriz" || /matriz/i.test(b.name);
    if (aIsMatriz !== bIsMatriz) return aIsMatriz ? -1 : 1;
    return a.name.localeCompare(b.name, "pt-BR");
  });

  const entriesByCommunity = new Map<string, typeof bundle.entries>();
  for (const entry of bundle.entries) {
    const existing = entriesByCommunity.get(entry.communityId) ?? [];
    entriesByCommunity.set(entry.communityId, [...existing, entry]);
  }

  const communityViews: CommunityScheduleGroupView[] = sortedCommunities
    .map((community) =>
      buildCommunityView(
        community.id,
        community.name,
        community.slug,
        community.address,
        entriesByCommunity.get(community.id) ?? [],
      ),
    )
    .filter((group) => group.sections.length > 0);

  const knownCommunityIds = new Set(bundle.communities.map((c) => c.id));
  const orphanEntries = bundle.entries.filter(
    (e) => !knownCommunityIds.has(e.communityId),
  );
  if (orphanEntries.length > 0) {
    communityViews.unshift(
      buildCommunityView(
        "igreja-matriz-fallback",
        "Igreja Matriz",
        "",
        undefined,
        orphanEntries,
      ),
    );
  }

  const formattedUpdatedAt = bundle.lastUpdatedAt
    ? new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Campo_Grande",
        dateStyle: "long",
      }).format(bundle.lastUpdatedAt)
    : null;

  return (
    <MdxPageLayout
      title="Horários"
      subtitle="Missas, confissões e atendimento da secretaria"
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Horários" }]}
    >
      <div className="space-y-6">
        {/* Linha única de contexto do dia (sem duplicar os horários em outro card) */}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--color-tinta-suave)]">
          <span className="font-medium text-[var(--color-tinta)]">
            Hoje, {formatCivilDateLongPtBr(today)}
          </span>
          {liturgicalToday && (
            <>
              <span aria-hidden="true">·</span>
              <span>{liturgicalToday.summaryLabel}</span>
              <LiturgicalColorBadge color={liturgicalToday.color} size="xs" />
            </>
          )}
        </p>

        {/* Exceções ativas ou próximas em destaque (Natal, Novena, etc.) */}
        {highlightedExceptions.length > 0 && (
          <aside
            aria-label="Horários especiais no período"
            className="space-y-3 border-l-4 border-[var(--color-dourado)] bg-[var(--color-pedra)] px-4 py-4 sm:px-5"
          >
            <h2 className="flex items-center gap-2 font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)]">
              <CalendarStarIcon
                aria-hidden="true"
                weight="light"
                className="size-5 text-[var(--color-azul-mariano)]"
              />
              Horários especiais no período
            </h2>
            <ul className="space-y-2.5">
              {highlightedExceptions.map((ex) => (
                <li key={ex.id} className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {ex.title}
                    </span>
                    <Badge variant="secondary">
                      {ex.startDate === ex.endDate
                        ? formatCivilDateLongPtBr(ex.startDate)
                        : `${ex.startDate} a ${ex.endDate}`}
                    </Badge>
                  </div>
                  {ex.note && (
                    <p className="text-sm text-[var(--color-tinta-suave)]">
                      {ex.note}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </aside>
        )}

        <CommunitySchedulesList
          communities={communityViews}
          todayWeekday={todayWeekday}
        />

        {formattedUpdatedAt && (
          <p className="pt-2 text-xs text-[var(--color-tinta-suave)]">
            Atualizado em {formattedUpdatedAt}.
          </p>
        )}
      </div>
    </MdxPageLayout>
  );
}
