import type { LivestreamOverrideStatus } from "@/domain/enums";
import type {
  ResolvedScheduleItem,
  TimeSlotDomain,
} from "@/domain/schedule/resolve-schedule";
import { parishLocalToUtc, toParishCivilDate } from "@/domain/time/civil-date";

export type LivestreamStatus =
  "live" | "upcoming" | "cancelled" | "ended" | "not_planned";

export interface LivestreamWindowSettings {
  readonly minutesBefore: number;
  readonly minutesAfter: number;
}

export interface LivestreamOverrideDomain {
  readonly slotId: string;
  readonly date: string;
  readonly status: LivestreamOverrideStatus;
  readonly note?: string;
}

export interface LivestreamStateInput {
  readonly now: Date;
  readonly date: string;
  readonly slot: TimeSlotDomain;
  readonly override?: LivestreamOverrideDomain | null;
  readonly settings: LivestreamWindowSettings;
}

/**
 * Calcula o estado da transmissão para uma faixa de horário em uma data civil (docs/03).
 * Bordas da janela são inclusivas: [start - minutesBefore, start + minutesAfter].
 */
export function livestreamState(input: LivestreamStateInput): LivestreamStatus {
  if (!input.slot.broadcastPlanned) {
    return "not_planned";
  }

  if (
    input.override &&
    input.override.status === "cancelled" &&
    input.override.slotId === input.slot.id &&
    input.override.date === input.date
  ) {
    return "cancelled";
  }

  const slotStartMs = parishLocalToUtc(input.date, input.slot.start).getTime();
  const windowStartMs = slotStartMs - input.settings.minutesBefore * 60_000;
  const windowEndMs = slotStartMs + input.settings.minutesAfter * 60_000;
  const nowMs = input.now.getTime();

  if (nowMs >= windowStartMs && nowMs <= windowEndMs) {
    return "live";
  }
  if (nowMs < windowStartMs) {
    return "upcoming";
  }
  return "ended";
}

export interface ResolvedBroadcastDay {
  readonly date: string;
  readonly items: readonly ResolvedScheduleItem[];
}

export interface PlannedBroadcast {
  readonly date: string;
  readonly slot: TimeSlotDomain;
  readonly startUtc: Date;
}

function findOverride(
  overrides: readonly LivestreamOverrideDomain[],
  slotId: string,
  date: string,
): LivestreamOverrideDomain | undefined {
  return overrides.find((o) => o.slotId === slotId && o.date === date);
}

/**
 * Encontra a próxima faixa `upcoming` nos dias resolvidos fornecidos (normalmente próximos 7 dias),
 * pulando dias sem transmissão prevista e ignorando faixas canceladas.
 */
export function nextBroadcast(
  now: Date,
  resolvedDays: readonly ResolvedBroadcastDay[],
  overrides: readonly LivestreamOverrideDomain[],
  settings: LivestreamWindowSettings,
): PlannedBroadcast | null {
  const sortedDays = [...resolvedDays].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  for (const day of sortedDays) {
    for (const item of day.items) {
      for (const slot of item.slots) {
        const override = findOverride(overrides, slot.id, day.date);
        const state = livestreamState({
          now,
          date: day.date,
          slot,
          override,
          settings,
        });
        if (state === "upcoming") {
          return {
            date: day.date,
            slot,
            startUtc: parishLocalToUtc(day.date, slot.start),
          };
        }
      }
    }
  }

  return null;
}

export type CurrentLivestreamSummary =
  | {
      readonly status: "live";
      readonly date: string;
      readonly slot: TimeSlotDomain;
    }
  | {
      readonly status: "cancelled";
      readonly date: string;
      readonly slot: TimeSlotDomain;
      readonly note?: string;
      readonly next: PlannedBroadcast | null;
    }
  | {
      readonly status: "none";
      readonly next: PlannedBroadcast | null;
    };

/**
 * Resume o estado atual da transmissão para exibição na Home e em /transmissao.
 */
export function resolveCurrentLivestream(
  now: Date,
  resolvedDays: readonly ResolvedBroadcastDay[],
  overrides: readonly LivestreamOverrideDomain[],
  settings: LivestreamWindowSettings,
): CurrentLivestreamSummary {
  const todayCivil = toParishCivilDate(now);
  const next = nextBroadcast(now, resolvedDays, overrides, settings);

  let cancelledToday: {
    date: string;
    slot: TimeSlotDomain;
    note?: string;
  } | null = null;

  for (const day of resolvedDays) {
    for (const item of day.items) {
      for (const slot of item.slots) {
        const override = findOverride(overrides, slot.id, day.date);
        const state = livestreamState({
          now,
          date: day.date,
          slot,
          override,
          settings,
        });

        if (state === "live") {
          return {
            status: "live",
            date: day.date,
            slot,
          };
        }

        if (
          state === "cancelled" &&
          day.date === todayCivil &&
          !cancelledToday
        ) {
          const slotStartMs = parishLocalToUtc(day.date, slot.start).getTime();
          const windowEndMs = slotStartMs + settings.minutesAfter * 60_000;
          if (now.getTime() <= windowEndMs) {
            cancelledToday = {
              date: day.date,
              slot,
              ...(override?.note ? { note: override.note } : {}),
            };
          }
        }
      }
    }
  }

  if (cancelledToday) {
    return {
      status: "cancelled",
      date: cancelledToday.date,
      slot: cancelledToday.slot,
      ...(cancelledToday.note ? { note: cancelledToday.note } : {}),
      next,
    };
  }

  return {
    status: "none",
    next,
  };
}
