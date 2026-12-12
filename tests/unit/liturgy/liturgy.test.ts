import { describe, expect, it } from "vitest";
import { computeEaster, getMovableDates } from "@/domain/liturgy/easter";
import { resolveYearCelebrations } from "@/domain/liturgy/precedence";
import {
  getLiturgicalDay,
  getLiturgicalMonth,
  getLoadedCelebrationsCatalog,
} from "@/domain/liturgy/resolve";
import { validateCelebrationsCatalog } from "@/domain/liturgy/rules";
import {
  getFirstSundayOfAdvent,
  getLiturgicalSeason,
  getLiturgicalYearInfo,
} from "@/domain/liturgy/seasons";
import type { Celebration } from "@/domain/liturgy/types";

describe("Calendário Litúrgico (docs/10 — E12)", () => {
  it("E12-1: calcula a Páscoa exatamente para a tabela 2022–2030", () => {
    const expected: Record<number, string> = {
      2022: "2022-04-17",
      2023: "2023-04-09",
      2024: "2024-03-31",
      2025: "2025-04-20",
      2026: "2026-04-05",
      2027: "2027-03-28",
      2028: "2028-04-16",
      2029: "2029-04-01",
      2030: "2030-04-21",
    };

    for (const [year, date] of Object.entries(expected)) {
      expect(computeEaster(Number(year))).toBe(date);
    }
  });

  it("E12-1: calcula datas móveis (Cinzas, Pentecostes e Corpus Christi na quinta-feira)", () => {
    const m2026 = getMovableDates(2026);
    expect(m2026.ashWednesday).toBe("2026-02-18");
    expect(m2026.corpusChristi).toBe("2026-06-04");

    const m2027 = getMovableDates(2027);
    expect(m2027.ashWednesday).toBe("2027-02-10");
    expect(m2027.pentecost).toBe("2027-05-16");
    expect(m2027.corpusChristi).toBe("2027-05-27");
  });

  it("E12-2: calcula 1º domingo do Advento e ciclos litúrgicos A/B/C e I/II", () => {
    expect(getFirstSundayOfAdvent(2024)).toBe("2024-12-01");
    expect(getFirstSundayOfAdvent(2025)).toBe("2025-11-30");
    expect(getFirstSundayOfAdvent(2026)).toBe("2026-11-29");
    expect(getFirstSundayOfAdvent(2027)).toBe("2027-11-28");

    const y2025 = getLiturgicalYearInfo(2025);
    expect(y2025.sundayCycle).toBe("A");
    expect(y2025.weekdayCycle).toBe("II");

    const y2026 = getLiturgicalYearInfo(2026);
    expect(y2026.sundayCycle).toBe("B");
    expect(y2026.weekdayCycle).toBe("I");
  });

  it("E12-2: identifica tempos litúrgicos corretamente (Advento, Natal, Quaresma, Páscoa, Tempo Comum)", () => {
    expect(getLiturgicalSeason("2026-12-01").season).toBe("advent");
    expect(getLiturgicalSeason("2026-12-25").season).toBe("christmas");
    expect(getLiturgicalSeason("2026-02-18").season).toBe("lent");
    expect(getLiturgicalSeason("2026-04-03").season).toBe("triduum");
    expect(getLiturgicalSeason("2026-04-05").season).toBe("easter");
    expect(getLiturgicalSeason("2026-08-10").season).toBe("ordinary");
  });

  it("E12-3: valida o catálogo com Zod e oculta entradas em draft no site", () => {
    const catalog = getLoadedCelebrationsCatalog();
    expect(catalog.length).toBeGreaterThan(10);

    // Entrada reviewed sem reviewedAt falha na validação
    expect(() =>
      validateCelebrationsCatalog([
        {
          id: "invalida",
          name: "Celebração sem data de revisão",
          rule: { type: "fixed", month: 5, day: 1 },
          rank: "feast",
          precedence: 7,
          color: "white",
          scope: "general",
          source: "Teste",
          reviewStatus: "reviewed",
        },
      ]),
    ).toThrowError(/reviewedAt/);

    // Entrada draft (ex.: Nossa Senhora Aparecida ainda pendente conferência) não aparece no site
    const oct12 = getLiturgicalDay("2026-10-12");
    expect(
      oct12.celebrations.some((c) => c.id === "our-lady-of-aparecida"),
    ).toBe(false);
  });

  it("E12-5 e E12-6: aplica transferências (Imaculada Conceição 2024/2030 e Anunciação 2027) e vínculo da Padroeira", () => {
    // 2026: 08/12 é terça -> celebração na própria data com nome patronal e série vinculada
    const dec8_2026 = getLiturgicalDay("2026-12-08");
    expect(dec8_2026.celebrations[0]?.id).toBe("immaculate-conception");
    expect(dec8_2026.celebrations[0]?.patronal).toBe(true);
    expect(dec8_2026.celebrations[0]?.linkedEventSeries).toBe(
      "novena-e-festa-da-padroeira",
    );
    expect(dec8_2026.color).toBe("white");

    // 2024 e 2030: 08/12 cai em domingo do Advento -> transferida para 09/12
    expect(
      getLiturgicalDay("2024-12-08").celebrations.some(
        (c) => c.id === "immaculate-conception",
      ),
    ).toBe(false);
    expect(getLiturgicalDay("2024-12-09").celebrations[0]?.id).toBe(
      "immaculate-conception",
    );

    expect(
      getLiturgicalDay("2030-12-08").celebrations.some(
        (c) => c.id === "immaculate-conception",
      ),
    ).toBe(false);
    expect(getLiturgicalDay("2030-12-09").celebrations[0]?.id).toBe(
      "immaculate-conception",
    );

    // 2027: 25/03 é Quinta-feira Santa -> Anunciação transferida para 05/04/2027
    expect(getLiturgicalDay("2027-03-25").celebrations[0]?.id).toBe(
      "holy-thursday",
    );
    expect(getLiturgicalDay("2027-04-05").celebrations[0]?.id).toBe(
      "annunciation",
    );
  });

  it("E12-5: memórias obrigatórias durante a Quaresma viram memórias facultativas", () => {
    const sampleMemorial: Celebration[] = [
      {
        id: "test-lent-memorial",
        name: "Memória de Teste na Quaresma",
        rule: { type: "fixed", month: 3, day: 10 },
        rank: "memorial",
        precedence: 10,
        color: "white",
        scope: "general",
        source: "Teste",
        reviewStatus: "reviewed",
        reviewedAt: "2026-12-12",
      },
    ];
    // 2026-03-10 cai na Quaresma (terça-feira)
    const resolved = resolveYearCelebrations(2026, sampleMemorial);
    const items = resolved.get("2026-03-10") ?? [];
    expect(items[0]?.effectiveRank).toBe("optional_memorial");

    const day = getLiturgicalDay("2026-03-10", { catalog: sampleMemorial });
    expect(day.optionalMemorials.map((m) => m.id)).toContain(
      "test-lent-memorial",
    );
  });

  it("E12-6: getLiturgicalMonth retorna todos os dias do mês", () => {
    const dec2026 = getLiturgicalMonth(2026, 12);
    expect(dec2026).toHaveLength(31);
    expect(dec2026[7]?.celebrations[0]?.id).toBe("immaculate-conception");
  });
});
