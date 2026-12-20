"use client";

import * as React from "react";
import Link from "next/link";
import {
  BroadcastIcon,
  CaretDownIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
} from "@phosphor-icons/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ScheduleEntryType } from "@/domain/enums";
import type { GroupedScheduleRow } from "@/domain/schedule/group-schedule-rows";
import { formatTimePtBr } from "@/domain/time/civil-date";

const TYPE_TITLES: Record<ScheduleEntryType, string> = {
  mass: "Missas",
  confession: "Confissões",
  office: "Secretaria paroquial",
  visit: "Visitação",
  adoration: "Adoração",
};

export interface CommunityScheduleSection {
  readonly type: ScheduleEntryType;
  readonly rows: readonly GroupedScheduleRow[];
}

export interface CommunityScheduleGroupView {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly shortAddress: string;
  readonly isMatriz: boolean;
  readonly hasSundayMass: boolean;
  readonly sundaySummary?: string;
  readonly sections: readonly CommunityScheduleSection[];
}

export interface CommunitySchedulesListProps {
  readonly communities: readonly CommunityScheduleGroupView[];
  readonly todayWeekday: number;
}

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function formatBroadcastNote(row: GroupedScheduleRow): string {
  if (!row.hasBroadcast) return "";
  if (row.broadcastSlots.length === row.slots.length) {
    return "transmitida ao vivo";
  }
  const times = row.broadcastSlots
    .map((slot) => formatTimePtBr(slot.start))
    .join(" e ");
  return `${times} transmitida ao vivo`;
}

function CommunitySections({
  sections,
  todayWeekday,
}: {
  readonly sections: readonly CommunityScheduleSection[];
  readonly todayWeekday: number;
}) {
  return (
    <div className="space-y-6">
      {sections.map(({ type, rows }) => (
        <div key={type} className="space-y-2.5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-azul-mariano)]">
            {TYPE_TITLES[type]}
          </h3>
          <ul className="divide-y divide-[var(--color-borda)]">
            {rows.map((row) => {
              const isToday = row.weekdays.includes(todayWeekday);
              const hasAdorationTag = row.tags.includes(
                "adoration_after_communion",
              );
              const broadcastNote = formatBroadcastNote(row);

              return (
                <li
                  key={row.key}
                  className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[var(--color-azul-profundo)]">
                        {row.weekdayLabel}
                      </span>
                      {isToday && (
                        <span className="inline-flex items-center bg-[var(--color-azul-mariano)] px-2 py-0.5 text-xs font-semibold text-[var(--color-branco)]">
                          Hoje
                        </span>
                      )}
                    </div>
                    {hasAdorationTag && (
                      <p className="text-sm text-[var(--color-tinta-suave)]">
                        Missa do Santíssimo, com adoração após a comunhão
                      </p>
                    )}
                    {row.note && (
                      <p className="text-sm text-[var(--color-tinta-suave)]">
                        {row.note}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:items-end">
                    <span className="text-base font-bold tabular-nums text-[var(--color-tinta)] sm:text-lg">
                      {row.formattedTime}
                    </span>
                    {broadcastNote && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-tinta-suave)]">
                        <BroadcastIcon
                          aria-label="Transmissão ao vivo"
                          weight="regular"
                          className="size-3.5 shrink-0 text-[var(--color-azul-mariano)]"
                        />
                        <span>{broadcastNote}</span>
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function CommunitySchedulesList({
  communities,
  todayWeekday,
}: CommunitySchedulesListProps) {
  const enableCompactMode = communities.length > 5;
  const [query, setQuery] = React.useState("");
  const [onlySunday, setOnlySunday] = React.useState(false);
  const [openIds, setOpenIds] = React.useState<ReadonlySet<string>>(() => {
    const initial = new Set<string>();
    for (const c of communities) {
      if (!enableCompactMode || c.isMatriz) {
        initial.add(c.id);
      }
    }
    return initial;
  });

  const normalizedQuery = normalizeSearch(query);
  const isFiltering = normalizedQuery.length > 0 || onlySunday;

  const visibleCommunities = React.useMemo(() => {
    if (!enableCompactMode) return communities;

    return communities.filter((community) => {
      if (onlySunday && !community.hasSundayMass) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = normalizeSearch(
          `${community.name} ${community.shortAddress}`,
        );
        return haystack.includes(normalizedQuery);
      }
      return true;
    });
  }, [communities, enableCompactMode, normalizedQuery, onlySunday]);

  function toggleCommunity(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  if (communities.length === 0) {
    return (
      <Card>
        <CardContent className="py-6 text-base text-[var(--color-tinta-suave)]">
          Os horários regulares estão sendo atualizados pela secretaria.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {enableCompactMode && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <MagnifyingGlassIcon
              aria-hidden="true"
              weight="regular"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--color-tinta-suave)]"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar comunidade por nome..."
              aria-label="Buscar comunidade por nome"
              className="min-h-11 bg-[var(--color-branco)] pl-9"
            />
          </div>

          <button
            type="button"
            aria-pressed={onlySunday}
            onClick={() => setOnlySunday((prev) => !prev)}
            className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center border px-4 text-sm font-semibold transition-colors ${
              onlySunday
                ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
            }`}
          >
            Só domingo
          </button>
        </div>
      )}

      {visibleCommunities.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-base text-[var(--color-tinta-suave)]">
            Nenhuma comunidade encontrada para esse filtro.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {visibleCommunities.map((community) => {
            const isExpanded =
              !enableCompactMode || isFiltering || openIds.has(community.id);
            const panelId = `horarios-comunidade-${community.id}`;

            const filteredSections = onlySunday
              ? community.sections
                  .map((sec) => ({
                    ...sec,
                    rows: sec.rows.filter((r) => r.weekdays.includes(0)),
                  }))
                  .filter((sec) => sec.rows.length > 0)
              : community.sections;

            return (
              <Card key={community.id}>
                <CardHeader
                  className={`bg-[var(--color-pedra)] ${
                    isExpanded ? "border-b border-[var(--color-borda)]" : ""
                  }`}
                >
                  {enableCompactMode ? (
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      onClick={() => toggleCommunity(community.id)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                    >
                      <div className="min-w-0 space-y-1">
                        <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)] group-hover:text-[var(--color-azul-mariano)]">
                          {community.name}
                        </CardTitle>
                        {community.shortAddress && (
                          <p className="flex items-center gap-1.5 text-sm text-[var(--color-tinta-suave)]">
                            <MapPinIcon
                              aria-hidden="true"
                              weight="light"
                              className="size-4 shrink-0"
                            />
                            <span>{community.shortAddress}</span>
                          </p>
                        )}
                        {!isExpanded && community.sundaySummary && (
                          <p className="text-sm font-semibold tabular-nums text-[var(--color-azul-profundo)]">
                            Domingo · {community.sundaySummary}
                          </p>
                        )}
                      </div>
                      <CaretDownIcon
                        aria-hidden="true"
                        weight="regular"
                        className={`size-5 shrink-0 text-[var(--color-tinta-suave)] transition-transform duration-150 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                          {community.name}
                        </CardTitle>
                        {community.slug && (
                          <Link
                            href={`/comunidades/${community.slug}`}
                            className="text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                          >
                            Ver comunidade
                          </Link>
                        )}
                      </div>
                      {community.shortAddress && (
                        <p className="flex items-center gap-1.5 text-sm text-[var(--color-tinta-suave)]">
                          <MapPinIcon
                            aria-hidden="true"
                            weight="light"
                            className="size-4 shrink-0"
                          />
                          <span>{community.shortAddress}</span>
                        </p>
                      )}
                    </>
                  )}
                </CardHeader>

                {isExpanded && (
                  <CardContent id={panelId} className="space-y-4 pt-5">
                    <CommunitySections
                      sections={filteredSections}
                      todayWeekday={todayWeekday}
                    />
                    {enableCompactMode && community.slug && (
                      <div className="pt-1">
                        <Link
                          href={`/comunidades/${community.slug}`}
                          className="text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                        >
                          Ver comunidade
                        </Link>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
