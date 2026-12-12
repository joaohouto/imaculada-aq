import { addDaysToCivilDate } from "@/domain/time/civil-date";

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Algoritmo de Meeus/Jones/Butcher para o Domingo de Páscoa no calendário gregoriano.
 * Função pura: retorna data civil YYYY-MM-DD.
 */
export function computeEaster(year: number): string {
  if (!Number.isInteger(year) || year < 1583 || year > 4099) {
    throw new RangeError(
      `Ano fora do intervalo suportado para Páscoa: ${year}`,
    );
  }

  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export interface MovableLiturgicalDates {
  readonly year: number;
  readonly ashWednesday: string;
  readonly palmSunday: string;
  readonly holyThursday: string;
  readonly goodFriday: string;
  readonly holySaturday: string;
  readonly easterSunday: string;
  readonly secondSundayOfEaster: string;
  readonly pentecost: string;
  readonly holyTrinity: string;
  readonly corpusChristi: string;
  readonly sacredHeart: string;
  readonly immaculateHeart: string;
}

/**
 * Calcula as principais datas móveis do ano civil a partir da Páscoa (docs/10).
 * Corpus Christi é sempre na quinta-feira (+60 dias).
 */
export function getMovableDates(year: number): MovableLiturgicalDates {
  const easter = computeEaster(year);
  return {
    year,
    ashWednesday: addDaysToCivilDate(easter, -46),
    palmSunday: addDaysToCivilDate(easter, -7),
    holyThursday: addDaysToCivilDate(easter, -3),
    goodFriday: addDaysToCivilDate(easter, -2),
    holySaturday: addDaysToCivilDate(easter, -1),
    easterSunday: easter,
    secondSundayOfEaster: addDaysToCivilDate(easter, 7),
    pentecost: addDaysToCivilDate(easter, 49),
    holyTrinity: addDaysToCivilDate(easter, 56),
    corpusChristi: addDaysToCivilDate(easter, 60),
    sacredHeart: addDaysToCivilDate(easter, 68),
    immaculateHeart: addDaysToCivilDate(easter, 69),
  };
}
