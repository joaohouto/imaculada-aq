import type {
  ScheduleEntryType,
  ScheduleExceptionMode,
  ScheduleTag,
} from "@/domain/enums";
import {
  addDaysToCivilDate,
  diffCivilDays,
  isDateInRange,
  timeOfDayToMinutes,
  weekdayOfCivilDate,
} from "@/domain/time/civil-date";

export interface TimeSlotDomain {
  readonly id: string;
  readonly start: string;
  readonly end?: string;
  readonly label?: string;
  readonly broadcastPlanned: boolean;
}

export interface ScheduleEntryDomain {
  readonly id: string;
  readonly type: ScheduleEntryType;
  readonly weekday: number;
  readonly communityId: string;
  readonly slots: readonly TimeSlotDomain[];
  readonly tags: readonly ScheduleTag[];
  readonly locationNote?: string;
  readonly note?: string;
  readonly active: boolean;
}

export interface ExceptionItemDomain {
  readonly type: ScheduleEntryType;
  readonly communityId?: string;
  readonly weekdays: readonly number[];
  readonly slots: readonly TimeSlotDomain[];
  readonly tags: readonly ScheduleTag[];
  readonly note?: string;
}

export interface ScheduleExceptionDomain {
  readonly id: string;
  readonly title: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly mode: ScheduleExceptionMode;
  readonly scope: {
    readonly types: readonly ScheduleEntryType[];
    readonly communityId?: string;
  };
  readonly items: readonly ExceptionItemDomain[];
  readonly note?: string;
  readonly active: boolean;
  readonly createdAt: Date;
}

export interface ResolvedScheduleItem {
  readonly source: "regular" | "exception";
  readonly isException: boolean;
  readonly exceptionId?: string;
  readonly exceptionTitle?: string;
  readonly type: ScheduleEntryType;
  readonly communityId?: string;
  readonly slots: readonly TimeSlotDomain[];
  readonly tags: readonly ScheduleTag[];
  readonly locationNote?: string;
  readonly note?: string;
}

function specificityScore(ex: ScheduleExceptionDomain): number {
  let score = 0;
  if (ex.scope.communityId) {
    score += 2;
  }
  if (ex.scope.types.length > 0) {
    score += 1;
  }
  return score;
}

function compareExceptionsAsc(
  a: ScheduleExceptionDomain,
  b: ScheduleExceptionDomain,
): number {
  // 1. Menos específica primeiro (mais específica aplica por último e vence)
  const scoreDiff = specificityScore(a) - specificityScore(b);
  if (scoreDiff !== 0) {
    return scoreDiff;
  }

  // 2. Período mais largo primeiro (o mais curto vence)
  const spanA = diffCivilDays(a.startDate, a.endDate);
  const spanB = diffCivilDays(b.startDate, b.endDate);
  if (spanA !== spanB) {
    return spanB - spanA;
  }

  // 3. Mais antiga primeiro (a mais recente vence)
  return a.createdAt.getTime() - b.createdAt.getTime();
}

function matchesScope(
  item: ResolvedScheduleItem,
  scope: ScheduleExceptionDomain["scope"],
): boolean {
  const typeMatch = scope.types.length === 0 || scope.types.includes(item.type);
  const communityMatch =
    !scope.communityId || scope.communityId === item.communityId;
  return typeMatch && communityMatch;
}

function sortSlots(slots: readonly TimeSlotDomain[]): TimeSlotDomain[] {
  return [...slots].sort(
    (a, b) => timeOfDayToMinutes(a.start) - timeOfDayToMinutes(b.start),
  );
}

function firstSlotMinutes(item: ResolvedScheduleItem): number {
  return item.slots[0]
    ? timeOfDayToMinutes(item.slots[0].start)
    : Number.MAX_SAFE_INTEGER;
}

/**
 * Resolve os horários efetivos de uma data civil (YYYY-MM-DD),
 * aplicando exceções ativas por ordem de especificidade (docs/03-modelo-de-dados.md).
 */
export function resolveSchedule(
  date: string,
  entries: readonly ScheduleEntryDomain[],
  exceptions: readonly ScheduleExceptionDomain[],
): ResolvedScheduleItem[] {
  const dow = weekdayOfCivilDate(date);

  let resolved: ResolvedScheduleItem[] = entries
    .filter((entry) => entry.active && entry.weekday === dow)
    .map((entry) => ({
      source: "regular",
      isException: false,
      type: entry.type,
      communityId: entry.communityId,
      slots: sortSlots(entry.slots),
      tags: [...entry.tags],
      ...(entry.locationNote !== undefined
        ? { locationNote: entry.locationNote }
        : {}),
      ...(entry.note !== undefined ? { note: entry.note } : {}),
    }));

  const applicable = exceptions
    .filter((ex) => ex.active && isDateInRange(date, ex.startDate, ex.endDate))
    .sort(compareExceptionsAsc);

  for (const ex of applicable) {
    if (ex.mode === "cancel" || ex.mode === "replace") {
      resolved = resolved.filter((item) => !matchesScope(item, ex.scope));
    }

    if (ex.mode === "replace" || ex.mode === "add") {
      const additions: ResolvedScheduleItem[] = ex.items
        .filter(
          (item) => item.weekdays.length === 0 || item.weekdays.includes(dow),
        )
        .map((item) => ({
          source: "exception",
          isException: true,
          exceptionId: ex.id,
          exceptionTitle: ex.title,
          type: item.type,
          ...(item.communityId !== undefined
            ? { communityId: item.communityId }
            : ex.scope.communityId !== undefined
              ? { communityId: ex.scope.communityId }
              : {}),
          slots: sortSlots(item.slots),
          tags: [...item.tags],
          ...(item.note !== undefined
            ? { note: item.note }
            : ex.note !== undefined
              ? { note: ex.note }
              : {}),
        }));

      resolved = [...resolved, ...additions];
    }
  }

  return resolved.sort((a, b) => firstSlotMinutes(a) - firstSlotMinutes(b));
}

export interface NextScheduledDay {
  readonly date: string;
  readonly offsetDays: number;
  readonly items: readonly ResolvedScheduleItem[];
}

/**
 * Encontra o próximo dia (até maxLookahead dias à frente) com ao menos uma
 * celebração ou atendimento registrado, para exibição no cartão "Hoje" em dias vazios (R1-16).
 */
export function findNextScheduledDay(
  today: string,
  entries: readonly ScheduleEntryDomain[],
  exceptions: readonly ScheduleExceptionDomain[],
  maxLookahead = 7,
): NextScheduledDay | null {
  for (let offset = 1; offset <= maxLookahead; offset += 1) {
    const candidateDate = addDaysToCivilDate(today, offset);
    const resolved = resolveSchedule(candidateDate, entries, exceptions);
    if (resolved.length > 0) {
      return { date: candidateDate, offsetDays: offset, items: resolved };
    }
  }
  return null;
}
