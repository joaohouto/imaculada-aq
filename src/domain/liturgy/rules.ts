import {
  addDaysToCivilDate,
  weekdayOfCivilDate,
} from "@/domain/time/civil-date";
import { computeEaster } from "./easter";
import { getFirstSundayOfAdvent } from "./seasons";
import { celebrationSchema, type Celebration, type DateRule } from "./types";

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Avalia uma regra de data (DateRule) para um ano civil específico.
 * Retorna data civil YYYY-MM-DD ou null se a data fixa não existir no ano (ex.: 29/02 em ano não bissexto).
 */
export function evaluateDateRule(rule: DateRule, year: number): string | null {
  switch (rule.type) {
    case "fixed": {
      const maxDay = daysInMonth(year, rule.month);
      if (rule.day > maxDay) return null;
      return `${year}-${pad2(rule.month)}-${pad2(rule.day)}`;
    }
    case "easter_offset": {
      return addDaysToCivilDate(computeEaster(year), rule.days);
    }
    case "advent_offset": {
      return addDaysToCivilDate(getFirstSundayOfAdvent(year), rule.days);
    }
    case "nth_weekday": {
      const maxDay = daysInMonth(year, rule.month);
      if (rule.nth === -1) {
        const lastDate = `${year}-${pad2(rule.month)}-${pad2(maxDay)}`;
        const dow = weekdayOfCivilDate(lastDate);
        const diff = (dow - rule.weekday + 7) % 7;
        return addDaysToCivilDate(lastDate, -diff);
      }
      const firstDate = `${year}-${pad2(rule.month)}-01`;
      const dow = weekdayOfCivilDate(firstDate);
      const firstMatchOffset = (rule.weekday - dow + 7) % 7;
      const day = 1 + firstMatchOffset + (rule.nth - 1) * 7;
      if (day > maxDay) return null;
      return `${year}-${pad2(rule.month)}-${pad2(day)}`;
    }
  }
}

/**
 * Valida o catálogo de celebrações com Zod: IDs únicos, regras válidas,
 * precedência 1..13 e reviewedAt obrigatório quando reviewStatus === 'reviewed'.
 */
export function validateCelebrationsCatalog(raw: unknown): Celebration[] {
  if (!Array.isArray(raw)) {
    throw new Error("O catálogo litúrgico deve ser um array JSON.");
  }
  const seenIds = new Set<string>();
  const validated: Celebration[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const parsed = celebrationSchema.safeParse(raw[i]);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new Error(
        `Entrada litúrgica inválida no índice ${i} (${issue?.path.join(".") ?? "raiz"}): ${issue?.message ?? "erro"}`,
      );
    }
    if (seenIds.has(parsed.data.id)) {
      throw new Error(`ID de celebração duplicado: "${parsed.data.id}".`);
    }
    seenIds.add(parsed.data.id);
    validated.push(parsed.data);
  }
  return validated;
}
