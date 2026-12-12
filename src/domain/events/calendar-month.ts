import type { EventCategory } from "@/domain/enums";

export interface CalendarEventItem {
  readonly id: string;
  readonly seriesName: string;
  readonly seriesSlug: string;
  readonly year: number;
  readonly category: EventCategory;
  readonly startDate: string; // YYYY-MM-DD
  readonly endDate?: string; // YYYY-MM-DD
  readonly startTime?: string;
  readonly endTime?: string;
  readonly location?: string;
  readonly displayStatus: "upcoming" | "to_confirm" | "completed" | "cancelled";
}

export interface CalendarDayCell {
  readonly date: string; // YYYY-MM-DD
  readonly day: number;
  readonly inCurrentMonth: boolean;
}

const MONTH_NAMES_PT_BR = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
] as const;

export function formatMonthYearPtBr(year: number, monthIndex: number): string {
  const safeMonth = ((monthIndex % 12) + 12) % 12;
  return `${MONTH_NAMES_PT_BR[safeMonth]} de ${year}`;
}

export function formatYmd(
  year: number,
  monthIndex: number,
  day: number,
): string {
  const y = String(year).padStart(4, "0");
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseCivilYearMonth(civilDate: string): {
  readonly year: number;
  readonly monthIndex: number;
} {
  const [yStr, mStr] = civilDate.split("-");
  const year = Number(yStr) || 2026;
  const monthIndex = Math.max(0, Math.min(11, (Number(mStr) || 1) - 1));
  return { year, monthIndex };
}

export function shiftMonth(
  year: number,
  monthIndex: number,
  delta: number,
): { readonly year: number; readonly monthIndex: number } {
  const total = year * 12 + monthIndex + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12;
  return { year: nextYear, monthIndex: nextMonth };
}

/**
 * Monta a grade mensal (35 ou 42 células) começando no domingo (padrão BR).
 */
export function buildMonthCalendarGrid(
  year: number,
  monthIndex: number,
): CalendarDayCell[] {
  const firstDayUtc = new Date(Date.UTC(year, monthIndex, 1));
  const startWeekday = firstDayUtc.getUTCDay(); // 0 = domingo
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const prevMonth = shiftMonth(year, monthIndex, -1);
  const daysInPrevMonth = new Date(
    Date.UTC(prevMonth.year, prevMonth.monthIndex + 1, 0),
  ).getUTCDate();
  const nextMonth = shiftMonth(year, monthIndex, 1);

  const totalCells = startWeekday + daysInMonth <= 35 ? 35 : 42;
  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    if (i < startWeekday) {
      const day = daysInPrevMonth - startWeekday + i + 1;
      cells.push({
        date: formatYmd(prevMonth.year, prevMonth.monthIndex, day),
        day,
        inCurrentMonth: false,
      });
    } else if (i < startWeekday + daysInMonth) {
      const day = i - startWeekday + 1;
      cells.push({
        date: formatYmd(year, monthIndex, day),
        day,
        inCurrentMonth: true,
      });
    } else {
      const day = i - (startWeekday + daysInMonth) + 1;
      cells.push({
        date: formatYmd(nextMonth.year, nextMonth.monthIndex, day),
        day,
        inCurrentMonth: false,
      });
    }
  }

  return cells;
}

export function eventCoversDate(
  event: CalendarEventItem,
  date: string,
): boolean {
  const end =
    event.endDate && event.endDate >= event.startDate
      ? event.endDate
      : event.startDate;
  return date >= event.startDate && date <= end;
}

export function getEventsOnDate(
  date: string,
  events: readonly CalendarEventItem[],
): CalendarEventItem[] {
  return events
    .filter((event) => eventCoversDate(event, date))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function getEventsInMonth(
  year: number,
  monthIndex: number,
  events: readonly CalendarEventItem[],
): CalendarEventItem[] {
  const monthStart = formatYmd(year, monthIndex, 1);
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const monthEnd = formatYmd(year, monthIndex, daysInMonth);

  return events
    .filter((event) => {
      const end =
        event.endDate && event.endDate >= event.startDate
          ? event.endDate
          : event.startDate;
      return event.startDate <= monthEnd && end >= monthStart;
    })
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}
