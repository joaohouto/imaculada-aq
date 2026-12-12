import { describe, expect, it } from "vitest";
import {
  buildMonthCalendarGrid,
  formatMonthYearPtBr,
  getEventsInMonth,
  getEventsOnDate,
  shiftMonth,
  type CalendarEventItem,
} from "@/domain/events/calendar-month";

const SAMPLE_EVENTS: readonly CalendarEventItem[] = [
  {
    id: "1",
    seriesName: "Novena e Festa da Padroeira",
    seriesSlug: "novena-e-festa-da-padroeira",
    year: 2026,
    category: "parish",
    startDate: "2026-11-29",
    endDate: "2026-12-08",
    startTime: "19:30",
    location: "Igreja Matriz",
    displayStatus: "completed",
  },
  {
    id: "2",
    seriesName: "Inflama Jovem",
    seriesSlug: "inflama-jovem",
    year: 2026,
    category: "pastoral",
    startDate: "2026-11-20",
    displayStatus: "completed",
  },
];

describe("calendar-month", () => {
  it("monta grade mensal começando no domingo com 35 ou 42 dias", () => {
    // Dezembro de 2026 começa na terça-feira (dia 1 = índice 2), 31 dias -> 35 células
    const dec2026 = buildMonthCalendarGrid(2026, 11);
    expect(dec2026).toHaveLength(35);
    expect(dec2026[0]).toEqual({
      date: "2026-11-29",
      day: 29,
      inCurrentMonth: false,
    });
    expect(dec2026[2]).toEqual({
      date: "2026-12-01",
      day: 1,
      inCurrentMonth: true,
    });
    expect(dec2026[32]).toEqual({
      date: "2026-12-31",
      day: 31,
      inCurrentMonth: true,
    });
  });

  it("navega corretamente entre viradas de ano", () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, monthIndex: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, monthIndex: 11 });
    expect(formatMonthYearPtBr(2026, 11)).toBe("dezembro de 2026");
  });

  it("detecta eventos que cruzam a virada do mês (ex.: Novena 29/11 a 08/12)", () => {
    expect(getEventsOnDate("2026-12-03", SAMPLE_EVENTS)).toHaveLength(1);
    expect(getEventsOnDate("2026-12-09", SAMPLE_EVENTS)).toHaveLength(0);
    expect(getEventsInMonth(2026, 11, SAMPLE_EVENTS).map((e) => e.id)).toEqual([
      "1",
    ]);
    expect(getEventsInMonth(2026, 10, SAMPLE_EVENTS).map((e) => e.id)).toEqual([
      "2",
      "1",
    ]);
  });
});
