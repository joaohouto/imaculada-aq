import {
  addDaysToCivilDate,
  weekdayOfCivilDate,
} from "@/domain/time/civil-date";
import { computeEaster } from "./easter";
import { evaluateDateRule } from "./rules";
import { getLiturgicalSeason } from "./seasons";
import type { Celebration, LiturgicalColor } from "./types";

export interface ScheduledCelebration {
  readonly date: string;
  readonly celebration: Celebration;
  readonly effectiveRank: Celebration["rank"];
  readonly effectiveColor: LiturgicalColor;
  readonly transferredFrom?: string;
}

/**
 * Precedência do dia base (domingo privilegiado, Tríduo, Semana Santa, Oitava, etc.)
 * conforme Tabela dos Dias Litúrgicos (1–13).
 */
export function getBaseDayPrecedence(date: string): number {
  const year = Number(date.slice(0, 4));
  const easter = computeEaster(year);
  const palmSunday = addDaysToCivilDate(easter, -7);
  const holyThursday = addDaysToCivilDate(easter, -3);
  const easterOctaveEnd = addDaysToCivilDate(easter, 7);
  const ashWednesday = addDaysToCivilDate(easter, -46);
  const dow = weekdayOfCivilDate(date);
  const seasonInfo = getLiturgicalSeason(date);

  // 1. Tríduo Pascal (Quinta Santa, Sexta da Paixão, Sábado Santo) e Domingo de Páscoa
  if (date >= holyThursday && date <= easter) return 1;

  // 2. Domingos do Advento, Quaresma e Páscoa; Quarta-feira de Cinzas; Semana Santa; Oitava da Páscoa
  if (date === ashWednesday) return 2;
  if (date >= palmSunday && date < holyThursday) return 2;
  if (date > easter && date <= easterOctaveEnd) return 2;
  if (
    dow === 0 &&
    (seasonInfo.season === "advent" ||
      seasonInfo.season === "lent" ||
      seasonInfo.season === "easter")
  ) {
    return 2;
  }

  // 6. Domingos do Natal e do Tempo Comum
  if (dow === 0) return 6;

  // 9. Dias de semana do Advento de 17 a 24/12, Oitava do Natal e Quaresma
  if (seasonInfo.season === "lent") return 9;
  if (seasonInfo.season === "advent" && date.slice(5) >= "12-17") return 9;
  if (date.slice(5) >= "12-26" && date.slice(5) <= "12-31") return 9;

  // 13. Demais dias de semana
  return 13;
}

/**
 * Encontra a próxima data disponível (não ocupada por dias de precedência 1..8)
 * para transferência de uma solenidade impedida (docs/10).
 */
function findTransferDate(
  originalDate: string,
  celebration: Celebration,
  year: number,
  occupiedSolemnityDates: ReadonlySet<string>,
): string {
  const easter = computeEaster(year);
  const palmSunday = addDaysToCivilDate(easter, -7);
  const secondSundayEaster = addDaysToCivilDate(easter, 7);

  // Regra explícita (docs/10): Anunciação (25/03) na Semana Santa ou Oitava da Páscoa
  // -> transferida para a segunda-feira depois do 2º Domingo da Páscoa.
  if (
    celebration.id === "annunciation" &&
    originalDate >= palmSunday &&
    originalDate <= secondSundayEaster
  ) {
    return addDaysToCivilDate(secondSundayEaster, 1);
  }

  // Regra explícita (docs/10): Imaculada Conceição (08/12) em domingo do Advento -> 09/12
  if (
    celebration.id === "immaculate-conception" &&
    weekdayOfCivilDate(originalDate) === 0
  ) {
    return addDaysToCivilDate(originalDate, 1);
  }

  // Regra geral: próximo dia que não seja ocupado por precedência 1..8 nem por outra solenidade
  let candidate = addDaysToCivilDate(originalDate, 1);
  for (let i = 0; i < 14; i += 1) {
    if (
      getBaseDayPrecedence(candidate) > 8 &&
      !occupiedSolemnityDates.has(candidate)
    ) {
      return candidate;
    }
    candidate = addDaysToCivilDate(candidate, 1);
  }
  return originalDate;
}

/**
 * Resolve precedência e transferências para todas as celebrações conferidas de um ano civil.
 */
export function resolveYearCelebrations(
  year: number,
  celebrations: readonly Celebration[],
): Map<string, ScheduledCelebration[]> {
  // Somente celebrações conferidas (reviewStatus === "reviewed") entram no cálculo público!
  const reviewed = celebrations.filter((c) => c.reviewStatus === "reviewed");

  const byDate = new Map<string, ScheduledCelebration[]>();
  const occupiedSolemnityDates = new Set<string>();

  // 1ª passada: solenidades (para conhecer datas ocupadas e aplicar transferências)
  const solemnities = reviewed
    .filter((c) => c.rank === "solemnity" || c.rank === "triduum")
    .sort((a, b) => a.precedence - b.precedence);

  for (const item of solemnities) {
    const rawDate = evaluateDateRule(item.rule, year);
    if (!rawDate) continue;

    const basePrec = getBaseDayPrecedence(rawDate);
    let targetDate = rawDate;
    let transferredFrom: string | undefined;

    // Se a solenidade é impedida por um dia de precedência menor (mais forte)
    if (
      item.rank === "solemnity" &&
      (basePrec < item.precedence || occupiedSolemnityDates.has(rawDate))
    ) {
      targetDate = findTransferDate(
        rawDate,
        item,
        year,
        occupiedSolemnityDates,
      );
      transferredFrom = rawDate;
    }

    occupiedSolemnityDates.add(targetDate);
    const list = byDate.get(targetDate) ?? [];
    list.push({
      date: targetDate,
      celebration: item,
      effectiveRank: item.rank,
      effectiveColor: item.color,
      ...(transferredFrom ? { transferredFrom } : {}),
    });
    byDate.set(targetDate, list);
  }

  // 2ª passada: festas e memórias
  const others = reviewed
    .filter((c) => c.rank !== "solemnity" && c.rank !== "triduum")
    .sort((a, b) => a.precedence - b.precedence);

  for (const item of others) {
    const rawDate = evaluateDateRule(item.rule, year);
    if (!rawDate) continue;

    const basePrec = getBaseDayPrecedence(rawDate);
    const existing = byDate.get(rawDate) ?? [];
    const seasonInfo = getLiturgicalSeason(rawDate);

    // Regra explícita (docs/10): memórias obrigatórias durante a Quaresma
    // são tratadas como memórias facultativas (comemoração).
    if (item.rank === "memorial" && seasonInfo.season === "lent") {
      // Não ocorre em domingos da Quaresma, Quarta de Cinzas ou Semana Santa
      if (basePrec <= 2) continue;
      existing.push({
        date: rawDate,
        celebration: item,
        effectiveRank: "optional_memorial",
        effectiveColor: seasonInfo.baseColor,
      });
      byDate.set(rawDate, existing);
      continue;
    }

    // Se já há uma celebração ou dia base mais forte, omite festas/memórias impedidas
    if (basePrec < item.precedence) continue;
    if (existing.some((e) => e.celebration.precedence < item.precedence)) {
      continue;
    }

    existing.push({
      date: rawDate,
      celebration: item,
      effectiveRank: item.rank,
      effectiveColor: item.color,
    });
    byDate.set(rawDate, existing);
  }

  return byDate;
}
