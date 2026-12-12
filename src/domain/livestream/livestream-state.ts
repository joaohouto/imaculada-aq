import type {
  ResolvedScheduleItem,
  TimeSlotDomain,
} from "@/domain/schedule/resolve-schedule";
import { parishLocalToUtc } from "@/domain/time/civil-date";

export type LivestreamStatus = "live" | "upcoming" | "ended" | "not_planned";

export interface LivestreamWindowSettings {
  readonly minutesBefore: number;
  readonly minutesAfter: number;
}

export interface LivestreamStateInput {
  readonly now: Date;
  readonly date: string;
  readonly slot: TimeSlotDomain;
  readonly settings: LivestreamWindowSettings;
}

/**
 * Calcula o estado da transmissão prevista para uma faixa de horário em uma data civil (ADR-0010).
 * Bordas da janela são inclusivas: [start - minutesBefore, start + minutesAfter].
 */
export function livestreamState(input: LivestreamStateInput): LivestreamStatus {
  if (!input.slot.broadcastPlanned) {
    return "not_planned";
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

/**
 * Encontra a próxima faixa `upcoming` nos dias resolvidos fornecidos (normalmente próximos 7 dias).
 */
export function nextBroadcast(
  now: Date,
  resolvedDays: readonly ResolvedBroadcastDay[],
  settings: LivestreamWindowSettings,
): PlannedBroadcast | null {
  const sortedDays = [...resolvedDays].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  for (const day of sortedDays) {
    for (const item of day.items) {
      for (const slot of item.slots) {
        const state = livestreamState({
          now,
          date: day.date,
          slot,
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
      readonly status: "none";
      readonly next: PlannedBroadcast | null;
    };

/**
 * Resume o estado atual da transmissão para exibição na Home e em /transmissao.
 */
export function resolveCurrentLivestream(
  now: Date,
  resolvedDays: readonly ResolvedBroadcastDay[],
  settings: LivestreamWindowSettings,
): CurrentLivestreamSummary {
  const next = nextBroadcast(now, resolvedDays, settings);

  for (const day of resolvedDays) {
    for (const item of day.items) {
      for (const slot of item.slots) {
        const state = livestreamState({
          now,
          date: day.date,
          slot,
          settings,
        });

        if (state === "live") {
          return {
            status: "live",
            date: day.date,
            slot,
          };
        }
      }
    }
  }

  return {
    status: "none",
    next,
  };
}
