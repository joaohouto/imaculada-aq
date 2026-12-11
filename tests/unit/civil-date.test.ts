import { describe, expect, it } from "vitest";
import {
  addDaysToCivilDate,
  diffCivilDays,
  formatCivilDateLongPtBr,
  formatTimePtBr,
  isDateInRange,
  isValidCivilDate,
  isValidTimeOfDay,
  listCivilDatesInRange,
  parishLocalToUtc,
  toParishCivilDate,
  toParishTimeOfDay,
  weekdayOfCivilDate,
} from "@/domain/time/civil-date";

describe("civil-date e fuso America/Campo_Grande", () => {
  it("valida datas civis e horários estritamente", () => {
    expect(isValidCivilDate("2026-11-29")).toBe(true);
    expect(isValidCivilDate("2024-02-29")).toBe(true);
    expect(isValidCivilDate("2026-02-29")).toBe(false);
    expect(isValidCivilDate("2026-13-01")).toBe(false);
    expect(isValidCivilDate("29/11/2026")).toBe(false);

    expect(isValidTimeOfDay("00:00")).toBe(true);
    expect(isValidTimeOfDay("19:30")).toBe(true);
    expect(isValidTimeOfDay("23:59")).toBe(true);
    expect(isValidTimeOfDay("24:00")).toBe(false);
    expect(isValidTimeOfDay("9:30")).toBe(false);
  });

  it("calcula dia da semana (0=domingo..6=sábado) independente do fuso da máquina", () => {
    // 2026-11-29 é domingo; 2026-12-03 é quinta
    expect(weekdayOfCivilDate("2026-11-29")).toBe(0);
    expect(weekdayOfCivilDate("2026-11-30")).toBe(1);
    expect(weekdayOfCivilDate("2026-12-03")).toBe(4);
    expect(weekdayOfCivilDate("2026-12-05")).toBe(6);
  });

  it("converte instantes perto da meia-noite para data civil local de Campo Grande (-04:00)", () => {
    // 2026-12-01T02:30:00Z = 2026-11-30 22:30 em Campo Grande
    const lateEveningMs = new Date("2026-12-01T02:30:00.000Z");
    expect(toParishCivilDate(lateEveningMs)).toBe("2026-11-30");
    expect(toParishTimeOfDay(lateEveningMs)).toBe("22:30");

    // 2026-12-01T04:00:00Z = 2026-12-01 00:00 em Campo Grande
    const midnightMs = new Date("2026-12-01T04:00:00.000Z");
    expect(toParishCivilDate(midnightMs)).toBe("2026-12-01");
    expect(toParishTimeOfDay(midnightMs)).toBe("00:00");
  });

  it("converte data civil + hora local para Date UTC exato", () => {
    const utc = parishLocalToUtc("2026-11-29", "19:30");
    expect(utc.toISOString()).toBe("2026-11-29T23:30:00.000Z");
  });

  it("manipula períodos inclusivos e soma de dias", () => {
    expect(addDaysToCivilDate("2026-11-29", 2)).toBe("2026-12-01");
    expect(diffCivilDays("2026-11-29", "2026-12-08")).toBe(9);
    expect(isDateInRange("2026-11-29", "2026-11-29", "2026-12-08")).toBe(true);
    expect(isDateInRange("2026-12-08", "2026-11-29", "2026-12-08")).toBe(true);
    expect(isDateInRange("2026-12-09", "2026-11-29", "2026-12-08")).toBe(false);
    expect(listCivilDatesInRange("2026-11-29", "2026-12-01")).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
    ]);
  });

  it("formata horário e data no padrão de docs/01", () => {
    expect(formatTimePtBr("19:30")).toBe("19h30");
    expect(formatTimePtBr("08:00")).toBe("8h");
    expect(formatCivilDateLongPtBr("2026-11-29")).toBe(
      "domingo, 29 de novembro",
    );
  });
});
