import { describe, expect, it } from "vitest";
import {
  formatWeekdayGroupPtBr,
  groupScheduleEntriesForDisplay,
  shortenCommunityAddress,
} from "@/domain/schedule/group-schedule-rows";
import type { ScheduleEntryDomain } from "@/domain/schedule/resolve-schedule";
import {
  formatTimeRangePtBr,
  formatTimeSlotsPtBr,
} from "@/domain/time/civil-date";

describe("formatTimeRangePtBr e formatTimeSlotsPtBr", () => {
  it("formata faixas no padrão único sem pontos separadores", () => {
    expect(formatTimeRangePtBr("08:00", "11:00")).toBe("8h–11h");
    expect(formatTimeRangePtBr("19:30")).toBe("19h30");
    expect(
      formatTimeSlotsPtBr([
        { start: "08:00", end: "11:00" },
        { start: "14:00", end: "17:00" },
      ]),
    ).toBe("8h–11h e 14h–17h");
    expect(formatTimeSlotsPtBr([{ start: "08:30" }, { start: "19:30" }])).toBe(
      "8h30 e 19h30",
    );
  });
});

describe("groupScheduleEntriesForDisplay e shortenCommunityAddress", () => {
  it("agrupa dias úteis idênticos em 'Segunda a sexta'", () => {
    const entries: ScheduleEntryDomain[] = [1, 2, 3, 4, 5].map((weekday) => ({
      id: `office-${weekday}`,
      type: "office",
      communityId: "matriz",
      weekday,
      slots: [
        {
          id: `m-${weekday}`,
          start: "08:00",
          end: "11:00",
          broadcastPlanned: false,
        },
        {
          id: `t-${weekday}`,
          start: "13:00",
          end: "17:30",
          broadcastPlanned: false,
        },
      ],
      tags: [],
      active: true,
    }));

    const rows = groupScheduleEntriesForDisplay(entries);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.weekdayLabel).toBe("Segunda a sexta");
    expect(rows[0]?.formattedTime).toBe("8h–11h e 13h–17h30");
    expect(rows[0]?.weekdays).toEqual([1, 2, 3, 4, 5]);
  });

  it("une duas entradas de domingo em uma única linha preservando transmissão", () => {
    const entries: ScheduleEntryDomain[] = [
      {
        id: "mass-sun-1",
        type: "mass",
        communityId: "matriz",
        weekday: 0,
        slots: [{ id: "s1", start: "08:30", broadcastPlanned: false }],
        tags: [],
        active: true,
      },
      {
        id: "mass-sun-2",
        type: "mass",
        communityId: "matriz",
        weekday: 0,
        slots: [{ id: "s2", start: "19:30", broadcastPlanned: true }],
        tags: [],
        active: true,
      },
    ];

    const rows = groupScheduleEntriesForDisplay(entries);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.weekdayLabel).toBe("Domingo");
    expect(rows[0]?.formattedTime).toBe("8h30 e 19h30");
    expect(rows[0]?.hasBroadcast).toBe(true);
    expect(rows[0]?.broadcastSlots.map((s) => s.start)).toEqual(["19:30"]);
  });

  it("encurta endereços removendo cidade e trechos longos", () => {
    expect(
      shortenCommunityAddress(
        'Praça Nossa Senhora da Imaculada Conceição, na entrada da cidade pela Ponte Roldão de Oliveira ("Ponte Velha") — Aquidauana-MS',
      ),
    ).toBe("Praça Nossa Senhora da Imaculada Conceição");
    expect(
      shortenCommunityAddress(
        "Rua Estevão Alves Corrêa, 1839, Bairro Alto — Aquidauana-MS",
      ),
    ).toBe("Rua Estevão Alves Corrêa, 1839, Bairro Alto");
  });

  it("formata combinações diversas de dias da semana", () => {
    expect(formatWeekdayGroupPtBr([0, 6])).toBe("Sábado e domingo");
    expect(formatWeekdayGroupPtBr([1, 3, 5])).toBe("Segunda, quarta e sexta");
    expect(formatWeekdayGroupPtBr([4])).toBe("Quinta-feira");
  });
});
