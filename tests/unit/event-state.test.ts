import { describe, expect, it } from "vitest";
import {
  buildNextYearEditionDraft,
  deriveOccurrenceDisplayStatus,
  findSeriesWithoutFutureEdition,
  type EventOccurrenceDomain,
  type EventSeriesDomain,
} from "@/domain/events/event-state";

describe("event-state (E5-1)", () => {
  it("deriva completed quando data final já passou, upcoming quando futura, to_confirm sem data e cancelled", () => {
    expect(
      deriveOccurrenceDisplayStatus(
        { status: "confirmed", startDate: "2026-11-29", endDate: "2026-12-08" },
        "2026-12-09",
      ),
    ).toBe("completed");

    // Último dia inclusivo ainda é upcoming
    expect(
      deriveOccurrenceDisplayStatus(
        { status: "confirmed", startDate: "2026-11-29", endDate: "2026-12-08" },
        "2026-12-08",
      ),
    ).toBe("upcoming");

    expect(
      deriveOccurrenceDisplayStatus({ status: "to_confirm" }, "2026-12-09"),
    ).toBe("to_confirm");

    expect(
      deriveOccurrenceDisplayStatus(
        { status: "cancelled", startDate: "2027-11-29" },
        "2026-12-09",
      ),
    ).toBe("cancelled");
  });

  it("identifica séries anuais sem edição futura para exibir como 'data a confirmar'", () => {
    const series: EventSeriesDomain[] = [
      {
        id: "s-novena",
        name: "Novena e Festa da Padroeira",
        slug: "novena-e-festa-da-padroeira",
        category: "parish",
        description: "Novena anual",
        typicalMonth: "novembro e dezembro",
        recurring: true,
        active: true,
      },
      {
        id: "s-cerco",
        name: "Cerco de Jericó",
        slug: "cerco-de-jerico",
        category: "parish",
        description: "Semana de oração",
        typicalMonth: "novembro",
        recurring: true,
        active: true,
      },
    ];

    const occurrences: EventOccurrenceDomain[] = [
      {
        id: "o-novena-2026",
        seriesId: "s-novena",
        year: 2026,
        startDate: "2026-11-29",
        endDate: "2026-12-08",
        status: "confirmed",
        program: [],
      },
      {
        id: "o-cerco-2027",
        seriesId: "s-cerco",
        year: 2027,
        status: "to_confirm",
        program: [],
      },
    ];

    // Em 2026-12-10: Novena 2026 já foi realizada e não tem 2027 -> entra na lista; Cerco já tem 2027 to_confirm
    const pending = findSeriesWithoutFutureEdition(
      series,
      occurrences,
      "2026-12-10",
    );
    expect(pending.map((s) => s.id)).toEqual(["s-novena"]);
  });

  it("buildNextYearEditionDraft copia programação e local, limpa datas e define to_confirm (UC16)", () => {
    const prev: EventOccurrenceDomain = {
      id: "o-novena-2026",
      seriesId: "s-novena",
      year: 2026,
      startDate: "2026-11-29",
      endDate: "2026-12-08",
      location: "Igreja Matriz",
      status: "confirmed",
      program: [{ dayLabel: "1º dia", items: ["18h45 Terço", "19h30 Missa"] }],
    };

    const draft = buildNextYearEditionDraft(prev);
    expect(draft.year).toBe(2027);
    expect(draft.status).toBe("to_confirm");
    expect(draft.location).toBe("Igreja Matriz");
    expect(draft.program).toEqual(prev.program);
    expect("startDate" in draft).toBe(false);
  });
});
