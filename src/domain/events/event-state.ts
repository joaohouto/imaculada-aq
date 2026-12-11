import type { EventCategory, EventOccurrenceStatus } from "@/domain/enums";

export interface EventSeriesDomain {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly category: EventCategory;
  readonly description: string;
  readonly pastoralId?: string;
  readonly typicalMonth?: string;
  readonly recurring: boolean;
  readonly active: boolean;
}

export interface EventProgramDay {
  readonly dayLabel: string;
  readonly items: readonly string[];
}

export interface EventOccurrenceDomain {
  readonly id: string;
  readonly seriesId: string;
  readonly year: number;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly startTime?: string;
  readonly endTime?: string;
  readonly location?: string;
  readonly status: EventOccurrenceStatus;
  readonly program: readonly EventProgramDay[];
}

export type DerivedOccurrenceDisplayStatus =
  "upcoming" | "to_confirm" | "completed" | "cancelled";

/**
 * Deriva o estado público de uma edição de evento (docs/03).
 * "completed" ("Realizado") é SEMPRE derivado, nunca gravado no banco.
 */
export function deriveOccurrenceDisplayStatus(
  occurrence: Pick<EventOccurrenceDomain, "status" | "startDate" | "endDate">,
  todayCivil: string,
): DerivedOccurrenceDisplayStatus {
  if (occurrence.status === "cancelled") {
    return "cancelled";
  }

  if (occurrence.status === "to_confirm" || !occurrence.startDate) {
    return "to_confirm";
  }

  const effectiveEnd = occurrence.endDate ?? occurrence.startDate;
  if (effectiveEnd < todayCivil) {
    return "completed";
  }

  return "upcoming";
}

/**
 * Retorna séries anuais ativas que ainda não possuem edição futura (upcoming ou to_confirm),
 * para exibição como "data a confirmar" na agenda (UC04).
 */
export function findSeriesWithoutFutureEdition(
  seriesList: readonly EventSeriesDomain[],
  occurrences: readonly EventOccurrenceDomain[],
  todayCivil: string,
): EventSeriesDomain[] {
  const seriesIdsWithFuture = new Set<string>();

  for (const occ of occurrences) {
    const derived = deriveOccurrenceDisplayStatus(occ, todayCivil);
    if (derived === "upcoming" || derived === "to_confirm") {
      seriesIdsWithFuture.add(occ.seriesId);
    }
  }

  return seriesList.filter(
    (series) =>
      series.active && series.recurring && !seriesIdsWithFuture.has(series.id),
  );
}

/**
 * Monta o rascunho da edição do próximo ano a partir de uma edição anterior (UC16):
 * copia local e programação, limpa datas e define status "to_confirm".
 */
export function buildNextYearEditionDraft(previous: EventOccurrenceDomain): {
  readonly seriesId: string;
  readonly year: number;
  readonly location?: string;
  readonly status: "to_confirm";
  readonly program: readonly EventProgramDay[];
} {
  return {
    seriesId: previous.seriesId,
    year: previous.year + 1,
    ...(previous.location !== undefined ? { location: previous.location } : {}),
    status: "to_confirm",
    program: previous.program.map((day) => ({
      dayLabel: day.dayLabel,
      items: [...day.items],
    })),
  };
}
