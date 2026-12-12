import rawCatalog from "@/content/liturgy/celebrations.br.json";
import rawLocalOverrides from "@/content/liturgy/local.json";
import { weekdayOfCivilDate } from "@/domain/time/civil-date";
import {
  resolveYearCelebrations,
  type ScheduledCelebration,
} from "./precedence";
import { validateCelebrationsCatalog } from "./rules";
import { getLiturgicalSeason } from "./seasons";
import {
  LITURGICAL_SEASON_LABELS,
  localOverridesMapSchema,
  type Celebration,
  type LiturgicalDay,
  type LocalOverride,
  type ResolvedCelebration,
} from "./types";

const WEEKDAY_NAMES_PT = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;

const VALIDATED_CATALOG: readonly Celebration[] =
  validateCelebrationsCatalog(rawCatalog);

const VALIDATED_LOCAL_OVERRIDES: Readonly<Record<string, LocalOverride>> =
  localOverridesMapSchema.parse(rawLocalOverrides);

const yearCache = new Map<number, Map<string, ScheduledCelebration[]>>();

function getYearMap(
  year: number,
  catalog: readonly Celebration[] = VALIDATED_CATALOG,
): Map<string, ScheduledCelebration[]> {
  if (catalog === VALIDATED_CATALOG) {
    const cached = yearCache.get(year);
    if (cached) return cached;
    const computed = resolveYearCelebrations(year, catalog);
    yearCache.set(year, computed);
    return computed;
  }
  return resolveYearCelebrations(year, catalog);
}

function buildFerialLabel(
  date: string,
  season: LiturgicalDay["season"],
  seasonWeek?: number,
): string {
  const dow = weekdayOfCivilDate(date);
  const seasonLabel = LITURGICAL_SEASON_LABELS[season];

  if (dow === 0 && seasonWeek) {
    if (season === "ordinary") {
      return `${seasonWeek}º Domingo do Tempo Comum`;
    }
    if (season === "easter") {
      return `${seasonWeek}º Domingo da Páscoa`;
    }
    return `${seasonWeek}º Domingo ${season === "lent" ? "da Quaresma" : `do ${seasonLabel}`}`;
  }

  const weekdayName = WEEKDAY_NAMES_PT[dow] ?? "Dia";
  if (seasonWeek && seasonWeek > 0) {
    const prep = season === "lent" ? "da Quaresma" : `do ${seasonLabel}`;
    return `${weekdayName} da ${seasonWeek}ª semana ${prep}`;
  }
  return `${weekdayName} · ${seasonLabel}`;
}

/**
 * Resolve o dia litúrgico completo para uma data civil YYYY-MM-DD (função pura com cache anual).
 */
export function getLiturgicalDay(
  date: string,
  options?: {
    readonly catalog?: readonly Celebration[];
    readonly localOverrides?: Readonly<Record<string, LocalOverride>>;
  },
): LiturgicalDay {
  const year = Number(date.slice(0, 4));
  const catalog = options?.catalog ?? VALIDATED_CATALOG;
  const localOverrides = options?.localOverrides ?? VALIDATED_LOCAL_OVERRIDES;

  const seasonInfo = getLiturgicalSeason(date);
  const scheduled = getYearMap(year, catalog).get(date) ?? [];

  const mainCelebrations: ResolvedCelebration[] = [];
  const optionalMemorials: Array<{ id: string; name: string }> = [];

  for (const item of scheduled) {
    const local = localOverrides[item.celebration.id];
    const displayName = local?.displayName ?? item.celebration.name;

    if (item.effectiveRank === "optional_memorial") {
      optionalMemorials.push({ id: item.celebration.id, name: displayName });
      continue;
    }

    mainCelebrations.push({
      id: item.celebration.id,
      name: displayName,
      rank: item.effectiveRank,
      color: item.effectiveColor,
      precedence: item.celebration.precedence,
      ...(local?.patronal ? { patronal: true } : {}),
      ...(local?.linkedEventSeries
        ? { linkedEventSeries: local.linkedEventSeries }
        : {}),
    });
  }

  mainCelebrations.sort((a, b) => a.precedence - b.precedence);
  const primary = mainCelebrations[0];
  const color = primary?.color ?? seasonInfo.baseColor;
  const summaryLabel =
    primary?.name ??
    buildFerialLabel(date, seasonInfo.season, seasonInfo.seasonWeek);

  return {
    date,
    season: seasonInfo.season,
    ...(seasonInfo.seasonWeek !== undefined
      ? { seasonWeek: seasonInfo.seasonWeek }
      : {}),
    color,
    celebrations: mainCelebrations,
    optionalMemorials,
    summaryLabel,
  };
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Retorna todos os dias litúrgicos de um mês civil (month: 1..12).
 */
export function getLiturgicalMonth(
  year: number,
  month: number,
  options?: {
    readonly catalog?: readonly Celebration[];
    readonly localOverrides?: Readonly<Record<string, LocalOverride>>;
  },
): LiturgicalDay[] {
  const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const days: LiturgicalDay[] = [];
  for (let day = 1; day <= totalDays; day += 1) {
    days.push(getLiturgicalDay(`${year}-${pad2(month)}-${pad2(day)}`, options));
  }
  return days;
}

export function getLoadedCelebrationsCatalog(): readonly Celebration[] {
  return VALIDATED_CATALOG;
}
