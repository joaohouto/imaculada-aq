import {
  addDaysToCivilDate,
  diffCivilDays,
  weekdayOfCivilDate,
} from "@/domain/time/civil-date";
import { computeEaster } from "./easter";
import type {
  LiturgicalColor,
  LiturgicalSeason,
  LiturgicalYearInfo,
} from "./types";

/**
 * 1º Domingo do Advento: domingo mais próximo de 30/11 (entre 27/11 e 03/12).
 */
export function getFirstSundayOfAdvent(year: number): string {
  const nov27 = `${year}-11-27`;
  const dow = weekdayOfCivilDate(nov27); // 0 = domingo
  const offset = (7 - dow) % 7;
  return addDaysToCivilDate(nov27, offset);
}

/**
 * Solenidade de Cristo Rei: domingo imediatamente anterior ao 1º Domingo do Advento.
 */
export function getChristTheKing(year: number): string {
  return addDaysToCivilDate(getFirstSundayOfAdvent(year), -7);
}

/**
 * Batismo do Senhor (encerra o Tempo do Natal):
 * Na norma geral / Brasil (quando Epifania é no domingo entre 2 e 8 de janeiro),
 * se a Epifania cai em 7 ou 8/1, o Batismo do Senhor é na segunda-feira seguinte;
 * caso contrário, é no domingo seguinte à Epifania (ou domingo após 6/1).
 * Aqui seguimos a regra clássica: primeiro domingo após 06/01 (07/01 a 13/01).
 */
export function getBaptismOfTheLord(year: number): string {
  const jan7 = `${year}-01-07`;
  const dow = weekdayOfCivilDate(jan7);
  const offset = (7 - dow) % 7;
  return addDaysToCivilDate(jan7, offset);
}

/**
 * Informações do Ano Litúrgico iniciado no Advento de `adventYear` (termina no ano civil `adventYear + 1`).
 * Ciclo dos domingos (docs/10): N = adventYear + 1; N % 3 === 1 -> A, === 2 -> B, === 0 -> C.
 * Ciclo dos dias de semana: N ímpar -> I, N par -> II.
 */
export function getLiturgicalYearInfo(adventYear: number): LiturgicalYearInfo {
  const endingCivilYear = adventYear + 1;
  const mod = endingCivilYear % 3;
  const sundayCycle: "A" | "B" | "C" = mod === 1 ? "A" : mod === 2 ? "B" : "C";
  const weekdayCycle: "I" | "II" = endingCivilYear % 2 === 1 ? "I" : "II";

  return {
    adventYear,
    endingCivilYear,
    sundayCycle,
    weekdayCycle,
    firstSundayOfAdvent: getFirstSundayOfAdvent(adventYear),
    easter: computeEaster(endingCivilYear),
  };
}

export interface LiturgicalSeasonInfo {
  readonly season: LiturgicalSeason;
  readonly seasonWeek?: number;
  readonly baseColor: LiturgicalColor;
}

/**
 * Determina o tempo litúrgico, a semana e a cor base de uma data civil (YYYY-MM-DD).
 */
export function getLiturgicalSeason(date: string): LiturgicalSeasonInfo {
  const year = Number(date.slice(0, 4));
  const easter = computeEaster(year);
  const ashWednesday = addDaysToCivilDate(easter, -46);
  const holyThursday = addDaysToCivilDate(easter, -3);
  const pentecost = addDaysToCivilDate(easter, 49);
  const firstAdvent = getFirstSundayOfAdvent(year);
  const christmas = `${year}-12-25`;
  const baptism = getBaptismOfTheLord(year);

  // 1. Natal do início do ano (01/01 até Batismo do Senhor)
  if (date <= baptism) {
    return { season: "christmas", baseColor: "white" };
  }

  // 2. Natal do fim do ano (25/12 a 31/12)
  if (date >= christmas) {
    return { season: "christmas", baseColor: "white" };
  }

  // 3. Advento (1º Domingo do Advento até 24/12)
  if (date >= firstAdvent) {
    const daysSinceAdvent = diffCivilDays(firstAdvent, date);
    const week = Math.floor(daysSinceAdvent / 7) + 1;
    // 3º Domingo do Advento (Gaudete) pode usar rosa; mantemos violet como cor base (rosa opcional na celebração)
    return { season: "advent", seasonWeek: week, baseColor: "violet" };
  }

  // 4. Tríduo Pascal (Quinta-feira Santa, Sexta-feira da Paixão, Sábado Santo)
  if (date >= holyThursday && date < easter) {
    const offset = diffCivilDays(easter, date);
    const baseColor: LiturgicalColor = offset === -2 ? "red" : "white";
    return { season: "triduum", baseColor };
  }

  // 5. Quaresma (Quarta-feira de Cinzas até Quarta-feira Santa)
  if (date >= ashWednesday && date < holyThursday) {
    const firstSundayLent = addDaysToCivilDate(ashWednesday, 4);
    const seasonWeek =
      date < firstSundayLent
        ? 0
        : Math.floor(diffCivilDays(firstSundayLent, date) / 7) + 1;
    return { season: "lent", seasonWeek, baseColor: "violet" };
  }

  // 6. Tempo Pascal (Domingo de Páscoa até Pentecostes)
  if (date >= easter && date <= pentecost) {
    const daysSinceEaster = diffCivilDays(easter, date);
    const week = Math.floor(daysSinceEaster / 7) + 1;
    return {
      season: "easter",
      seasonWeek: week,
      baseColor: date === pentecost ? "red" : "white",
    };
  }

  // 7. Tempo Comum — Parte I (dia seguinte ao Batismo até terça antes das Cinzas)
  if (date > baptism && date < ashWednesday) {
    const mondayAfterBaptism = addDaysToCivilDate(baptism, 1);
    const daysSinceStart = diffCivilDays(mondayAfterBaptism, date);
    const week = Math.floor(daysSinceStart / 7) + 1;
    return { season: "ordinary", seasonWeek: week, baseColor: "green" };
  }

  // 8. Tempo Comum — Parte II (dia seguinte a Pentecostes até véspera do 1º Advento)
  // A última semana do Tempo Comum é sempre a 34ª (semana de Cristo Rei)
  const christTheKing = getChristTheKing(year);
  const weeksBeforeChristKing = Math.floor(
    diffCivilDays(date, christTheKing) / 7,
  );
  const week = Math.max(1, 34 - weeksBeforeChristKing);
  return { season: "ordinary", seasonWeek: week, baseColor: "green" };
}
