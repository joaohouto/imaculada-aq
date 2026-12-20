export const PARISH_TIMEZONE = "America/Campo_Grande";

const CIVIL_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_OF_DAY_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function parseCivilDateParts(
  date: string,
): { year: number; month: number; day: number } | null {
  const match = CIVIL_DATE_REGEX.exec(date);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function isValidCivilDate(date: string): boolean {
  return parseCivilDateParts(date) !== null;
}

export function isValidTimeOfDay(time: string): boolean {
  return TIME_OF_DAY_REGEX.test(time);
}

/**
 * Converte HH:mm (ou H:mm legado) em minutos desde 00:00 para ordenação numérica.
 */
export function timeOfDayToMinutes(time: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) {
    return Number.MAX_SAFE_INTEGER;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Converte um instante ISO (ex.: published do RSS do YouTube) para data BR (dd/mm/aaaa)
 * no fuso America/Campo_Grande.
 */
export function toParishBrDateFromIso(isoDate: string): string | null {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  const civil = toParishCivilDate(parsed);
  const [y, m, d] = civil.split("-");
  if (!y || !m || !d) return null;
  return `${d}/${m}/${y}`;
}

export function formatIsoInstantLongPtBr(isoDate: string): string | null {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  const civil = toParishCivilDate(parsed);
  const parts = parseCivilDateParts(civil);
  if (!parts) return null;
  const noonUtc = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, 12),
  );
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(noonUtc);
}

/**
 * Retorna o dia da semana (0 = domingo .. 6 = sábado) de uma data civil YYYY-MM-DD,
 * de forma 100% independente do fuso da máquina.
 */
export function weekdayOfCivilDate(date: string): number {
  const parts = parseCivilDateParts(date);
  if (!parts) {
    throw new Error(`Data civil inválida: ${date}`);
  }
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

export function addDaysToCivilDate(date: string, days: number): string {
  const parts = parseCivilDateParts(date);
  if (!parts) {
    throw new Error(`Data civil inválida: ${date}`);
  }
  const result = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day + days),
  );
  const y = String(result.getUTCFullYear()).padStart(4, "0");
  const m = String(result.getUTCMonth() + 1).padStart(2, "0");
  const d = String(result.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function diffCivilDays(startDate: string, endDate: string): number {
  const start = parseCivilDateParts(startDate);
  const end = parseCivilDateParts(endDate);
  if (!start || !end) {
    throw new Error(`Período civil inválido: ${startDate} .. ${endDate}`);
  }
  const startUtc = Date.UTC(start.year, start.month - 1, start.day);
  const endUtc = Date.UTC(end.year, end.month - 1, end.day);
  return Math.round((endUtc - startUtc) / 86_400_000);
}

export function isDateInRange(
  date: string,
  startDate: string,
  endDate: string,
): boolean {
  return date >= startDate && date <= endDate;
}

export function listCivilDatesInRange(
  startDate: string,
  endDate: string,
  maxDays = 90,
): string[] {
  const span = diffCivilDays(startDate, endDate);
  if (span < 0) {
    return [];
  }
  const count = Math.min(span + 1, maxDays);
  const dates: string[] = [];
  for (let i = 0; i < count; i += 1) {
    dates.push(addDaysToCivilDate(startDate, i));
  }
  return dates;
}

/**
 * Converte um instante UTC para a data civil (YYYY-MM-DD) em America/Campo_Grande.
 */
export function toParishCivilDate(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: PARISH_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
}

/**
 * Converte um instante UTC para o horário local (HH:mm) em America/Campo_Grande.
 */
export function toParishTimeOfDay(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: PARISH_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
}

/**
 * Converte data civil (YYYY-MM-DD) + horário local (HH:mm) em America/Campo_Grande
 * para um instante UTC (Date), respeitando o offset real do fuso naquela data.
 */
export function parishLocalToUtc(date: string, time: string): Date {
  const dateParts = parseCivilDateParts(date);
  const timeMatch = TIME_OF_DAY_REGEX.exec(time);
  if (!dateParts || !timeMatch) {
    throw new Error(`Data ou horário inválido: ${date} ${time}`);
  }

  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);

  // Chute inicial em UTC; depois medimos a diferença entre UTC e o relógio local do fuso
  const guessUtcMs = Date.UTC(
    dateParts.year,
    dateParts.month - 1,
    dateParts.day,
    hour,
    minute,
    0,
  );
  const guessDate = new Date(guessUtcMs);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: PARISH_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(guessDate);

  const localAsUtcMs = Date.UTC(
    Number(parts.find((p) => p.type === "year")?.value),
    Number(parts.find((p) => p.type === "month")?.value) - 1,
    Number(parts.find((p) => p.type === "day")?.value),
    Number(parts.find((p) => p.type === "hour")?.value),
    Number(parts.find((p) => p.type === "minute")?.value),
    0,
  );

  const offsetMs = localAsUtcMs - guessUtcMs;
  return new Date(guessUtcMs - offsetMs);
}

/**
 * Formata "19:30" como "19h30" e "08:00" como "8h" (docs/01).
 */
export function formatTimePtBr(time: string): string {
  const match = TIME_OF_DAY_REGEX.exec(time);
  if (!match) {
    return time;
  }
  const hour = Number(match[1]);
  const minute = match[2];
  return minute === "00" ? `${hour}h` : `${hour}h${minute}`;
}

/**
 * Formata uma faixa de horário no padrão único do site: "8h–11h" ou "19h30".
 */
export function formatTimeRangePtBr(start: string, end?: string): string {
  const formattedStart = formatTimePtBr(start);
  if (!end) {
    return formattedStart;
  }
  return `${formattedStart}–${formatTimePtBr(end)}`;
}

/**
 * Formata uma lista de faixas sem pontos separadores: "8h–11h e 14h–17h", "8h30 e 19h30".
 */
export function formatTimeSlotsPtBr(
  slots: readonly { readonly start: string; readonly end?: string }[],
): string {
  const parts = slots.map((s) => formatTimeRangePtBr(s.start, s.end));
  if (parts.length <= 1) {
    return parts[0] ?? "";
  }
  if (parts.length === 2) {
    return `${parts[0]} e ${parts[1]}`;
  }
  return `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`;
}

export function formatCivilDateLongPtBr(date: string): string {
  const parts = parseCivilDateParts(date);
  if (!parts) {
    return date;
  }
  const noonUtc = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, 12),
  );
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(noonUtc);
}
