import type {
  ScheduleEntryDomain,
  TimeSlotDomain,
} from "@/domain/schedule/resolve-schedule";
import {
  formatTimeSlotsPtBr,
  timeOfDayToMinutes,
} from "@/domain/time/civil-date";

const WEEKDAY_FULL = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;

const WEEKDAY_SHORT = [
  "domingo",
  "segunda",
  "terça",
  "quarta",
  "quinta",
  "sexta",
  "sábado",
] as const;

function capitalizeFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Formata um conjunto de dias da semana (0=domingo..6=sábado) de forma natural:
 * - [0] -> "Domingo"
 * - [4] -> "Quinta-feira"
 * - [1,2,3,4,5] -> "Segunda a sexta"
 * - [1,3,5] -> "Segunda, quarta e sexta"
 */
export function formatWeekdayGroupPtBr(weekdays: readonly number[]): string {
  const unique = Array.from(new Set(weekdays))
    .filter((d) => d >= 0 && d <= 6)
    .sort((a, b) => a - b);

  if (unique.length === 0) return "";
  if (unique.length === 1) return WEEKDAY_FULL[unique[0]!] ?? "";
  if (unique.length === 7) return "Todos os dias";

  // Verifica se formam uma sequência contínua (ex.: 1..5 = Segunda a sexta)
  const isContiguous = unique.every(
    (day, idx) => idx === 0 || day === unique[idx - 1]! + 1,
  );
  if (isContiguous && unique.length >= 3) {
    const first = WEEKDAY_SHORT[unique[0]!]!;
    const last = WEEKDAY_SHORT[unique[unique.length - 1]!]!;
    return `${capitalizeFirst(first)} a ${last}`;
  }

  // Sábado e domingo
  if (unique.length === 2 && unique[0] === 0 && unique[1] === 6) {
    return "Sábado e domingo";
  }

  const names = unique.map((d) => WEEKDAY_SHORT[d]!);
  if (names.length === 2) {
    return `${capitalizeFirst(names[0]!)} e ${names[1]}`;
  }
  return `${capitalizeFirst(names[0]!)}, ${names.slice(1, -1).join(", ")} e ${names[names.length - 1]}`;
}

/**
 * Encurta o endereço da comunidade para uma linha curta no cabeçalho de /horarios,
 * removendo sufixos de cidade ("— Aquidauana-MS") e trechos explicativos longos.
 */
export function shortenCommunityAddress(address?: string): string {
  if (!address) return "";
  let clean = address
    .trim()
    // Remove sufixo "— Aquidauana-MS", "- Aquidauana/MS", ", Aquidauana-MS"
    .replace(/\s*[—–,-]\s*Aquidauana(?:\s*[-/]\s*MS)?\.?\s*$/i, "")
    // Remove trechos descritivos longos como ', na entrada da cidade...'
    .replace(/,\s*na entrada da cidade.*$/i, "")
    // Remove referências entre parênteses no final
    .replace(/\s*\([^)]*\)\s*$/g, "")
    .trim();

  // Remove vírgula/traço solto no final
  clean = clean.replace(/[,;—–-]+\s*$/, "").trim();
  return clean;
}

export interface GroupedScheduleRow {
  readonly key: string;
  readonly weekdays: readonly number[];
  readonly weekdayLabel: string;
  readonly slots: readonly TimeSlotDomain[];
  readonly formattedTime: string;
  readonly hasBroadcast: boolean;
  readonly broadcastSlots: readonly TimeSlotDomain[];
  readonly tags: readonly string[];
  readonly note?: string;
}

function buildSlotSignature(slots: readonly TimeSlotDomain[]): string {
  return slots
    .map(
      (s) =>
        `${s.start}|${s.end ?? ""}|${s.label ?? ""}|${s.broadcastPlanned ? "1" : "0"}`,
    )
    .join(";");
}

/**
 * Agrupa entradas de horário do mesmo tipo dentro de uma comunidade:
 * 1) Une múltiplas entradas do mesmo dia da semana em uma única linha (ex.: Domingo 8h30 e 19h30).
 * 2) Une dias da semana que têm exatamente os mesmos horários, observações e tags (ex.: Segunda a sexta 8h–11h e 13h–17h30).
 */
export function groupScheduleEntriesForDisplay(
  entries: readonly ScheduleEntryDomain[],
): GroupedScheduleRow[] {
  if (entries.length === 0) return [];

  // Passo 1: agrega entradas do mesmo dia da semana
  const byWeekday = new Map<
    number,
    {
      slots: TimeSlotDomain[];
      tags: Set<string>;
      notes: Set<string>;
    }
  >();

  for (const entry of entries) {
    const bucket = byWeekday.get(entry.weekday) ?? {
      slots: [],
      tags: new Set<string>(),
      notes: new Set<string>(),
    };

    for (const slot of entry.slots) {
      bucket.slots.push(slot);
    }
    for (const tag of entry.tags) {
      bucket.tags.add(tag);
    }
    if (entry.note?.trim()) {
      bucket.notes.add(entry.note.trim());
    }

    byWeekday.set(entry.weekday, bucket);
  }

  // Normaliza cada dia da semana e gera uma assinatura para agrupar dias idênticos
  const mergedBySignature = new Map<
    string,
    {
      weekdays: number[];
      slots: TimeSlotDomain[];
      tags: string[];
      note?: string;
    }
  >();

  const sortedWeekdays = Array.from(byWeekday.keys()).sort((a, b) => a - b);

  for (const weekday of sortedWeekdays) {
    const bucket = byWeekday.get(weekday)!;
    const sortedSlots = [...bucket.slots].sort(
      (a, b) => timeOfDayToMinutes(a.start) - timeOfDayToMinutes(b.start),
    );
    const sortedTags = Array.from(bucket.tags).sort();
    const note =
      bucket.notes.size > 0 ? Array.from(bucket.notes).join(" · ") : undefined;

    const signature = `${buildSlotSignature(sortedSlots)}||${sortedTags.join(",")}||${note ?? ""}`;
    const existing = mergedBySignature.get(signature);
    if (existing) {
      existing.weekdays.push(weekday);
    } else {
      mergedBySignature.set(signature, {
        weekdays: [weekday],
        slots: sortedSlots,
        tags: sortedTags,
        ...(note ? { note } : {}),
      });
    }
  }

  return Array.from(mergedBySignature.values())
    .sort((a, b) => (a.weekdays[0] ?? 0) - (b.weekdays[0] ?? 0))
    .map((group) => {
      const broadcastSlots = group.slots.filter((s) => s.broadcastPlanned);
      return {
        key: `${group.weekdays.join("-")}-${buildSlotSignature(group.slots)}`,
        weekdays: group.weekdays,
        weekdayLabel: formatWeekdayGroupPtBr(group.weekdays),
        slots: group.slots,
        formattedTime: formatTimeSlotsPtBr(group.slots),
        hasBroadcast: broadcastSlots.length > 0,
        broadcastSlots,
        tags: group.tags,
        ...(group.note ? { note: group.note } : {}),
      };
    });
}
