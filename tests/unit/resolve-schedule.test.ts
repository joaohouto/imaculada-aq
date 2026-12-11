import { describe, expect, it } from "vitest";
import {
  resolveSchedule,
  type ScheduleEntryDomain,
  type ScheduleExceptionDomain,
} from "@/domain/schedule/resolve-schedule";

const MATRIZ = "507f1f77bcf86cd799439011";
const SAGRADA_FAMILIA = "507f1f77bcf86cd799439022";

const REGULAR_ENTRIES: readonly ScheduleEntryDomain[] = [
  {
    id: "entry-sun-mass",
    type: "mass",
    weekday: 0, // domingo
    communityId: MATRIZ,
    slots: [
      { id: "slot-sun-0830", start: "08:30", broadcastPlanned: false },
      { id: "slot-sun-1930", start: "19:30", broadcastPlanned: true },
    ],
    tags: [],
    active: true,
  },
  {
    id: "entry-thu-mass",
    type: "mass",
    weekday: 4, // quinta
    communityId: MATRIZ,
    slots: [
      {
        id: "slot-thu-1930",
        start: "19:30",
        label: "Missa do Santíssimo",
        broadcastPlanned: true,
      },
    ],
    tags: ["adoration_after_communion"],
    active: true,
  },
  {
    id: "entry-thu-confession",
    type: "confession",
    weekday: 4,
    communityId: MATRIZ,
    slots: [
      {
        id: "slot-conf-am",
        start: "08:00",
        end: "11:00",
        broadcastPlanned: false,
      },
      {
        id: "slot-conf-pm",
        start: "14:00",
        end: "17:00",
        broadcastPlanned: false,
      },
    ],
    tags: [],
    active: true,
  },
  {
    id: "entry-sf-sun-mass",
    type: "mass",
    weekday: 0,
    communityId: SAGRADA_FAMILIA,
    slots: [{ id: "slot-sf-0900", start: "09:00", broadcastPlanned: false }],
    tags: [],
    active: true,
  },
  {
    id: "entry-inactive",
    type: "mass",
    weekday: 0,
    communityId: MATRIZ,
    slots: [{ id: "slot-inactive", start: "07:00", broadcastPlanned: false }],
    tags: [],
    active: false,
  },
];

describe("resolveSchedule (docs/03 e docs/05)", () => {
  it("retorna horários regulares ordenados em dia sem exceção e ignora entradas inativas", () => {
    // 2026-11-22 é domingo
    const result = resolveSchedule("2026-11-22", REGULAR_ENTRIES, []);
    expect(result).toHaveLength(2);
    expect(result[0]?.communityId).toBe(MATRIZ);
    expect(result[0]?.isException).toBe(false);
    expect(result[0]?.slots.map((s) => s.start)).toEqual(["08:30", "19:30"]);
    expect(result[1]?.communityId).toBe(SAGRADA_FAMILIA);
  });

  it("retorna lista vazia quando não há entrada nem exceção para o dia", () => {
    // 2026-11-21 é sábado (sem entradas no fixture)
    const result = resolveSchedule("2026-11-21", REGULAR_ENTRIES, []);
    expect(result).toEqual([]);
  });

  it("aplica exceção replace dentro do período (fronteiras inclusivas) e volta ao regular depois", () => {
    const replaceEx: ScheduleExceptionDomain = {
      id: "ex-replace",
      title: "Horário Especial de Fim de Ano",
      startDate: "2026-12-20",
      endDate: "2026-12-27",
      mode: "replace",
      scope: { types: ["mass"], communityId: MATRIZ },
      items: [
        {
          type: "mass",
          communityId: MATRIZ,
          weekdays: [0],
          slots: [
            { id: "slot-sp-1800", start: "18:00", broadcastPlanned: true },
          ],
          tags: [],
        },
      ],
      active: true,
      createdAt: new Date("2026-11-01T12:00:00.000Z"),
    };

    // Primeiro dia do período (domingo)
    const firstDay = resolveSchedule("2026-12-20", REGULAR_ENTRIES, [
      replaceEx,
    ]);
    const matrizFirst = firstDay.filter((item) => item.communityId === MATRIZ);
    expect(matrizFirst).toHaveLength(1);
    expect(matrizFirst[0]?.isException).toBe(true);
    expect(matrizFirst[0]?.exceptionTitle).toBe(
      "Horário Especial de Fim de Ano",
    );
    expect(matrizFirst[0]?.slots[0]?.start).toBe("18:00");
    // Outra comunidade não foi afetada
    expect(firstDay.some((item) => item.communityId === SAGRADA_FAMILIA)).toBe(
      true,
    );

    // Último dia do período (domingo)
    const lastDay = resolveSchedule("2026-12-27", REGULAR_ENTRIES, [replaceEx]);
    expect(
      lastDay.find((item) => item.communityId === MATRIZ)?.isException,
    ).toBe(true);

    // Dia seguinte ao fim (domingo seguinte): regular volta sozinho
    const afterEnd = resolveSchedule("2027-01-03", REGULAR_ENTRIES, [
      replaceEx,
    ]);
    const matrizAfter = afterEnd.find((item) => item.communityId === MATRIZ);
    expect(matrizAfter?.isException).toBe(false);
    expect(matrizAfter?.slots.map((s) => s.start)).toEqual(["08:30", "19:30"]);
  });

  it("permite exceção add (semana da Novena) conviver com o horário dominical regular", () => {
    const novena: ScheduleExceptionDomain = {
      id: "ex-novena",
      title: "Novena e Festa da Padroeira",
      startDate: "2026-11-29",
      endDate: "2026-12-08",
      mode: "add",
      scope: { types: ["mass"], communityId: MATRIZ },
      items: [
        {
          type: "mass",
          communityId: MATRIZ,
          weekdays: [],
          slots: [
            {
              id: "slot-terco",
              start: "18:45",
              label: "Terço Mariano",
              broadcastPlanned: false,
            },
          ],
          tags: [],
        },
      ],
      active: true,
      createdAt: new Date("2026-11-01T12:00:00.000Z"),
    };

    // Domingo 2026-11-29: tem regular (08:30 e 19:30) + Novena (18:45) + Sagrada Família (09:00)
    const sunday = resolveSchedule("2026-11-29", REGULAR_ENTRIES, [novena]);
    expect(sunday).toHaveLength(3);
    expect(
      sunday.some(
        (item) => item.isException && item.slots[0]?.start === "18:45",
      ),
    ).toBe(true);
    expect(
      sunday.some((item) => !item.isException && item.communityId === MATRIZ),
    ).toBe(true);
  });

  it("aplica cancel de confissão em feriado sem remover a missa do mesmo dia", () => {
    const holidayCancel: ScheduleExceptionDomain = {
      id: "ex-cancel-conf",
      title: "Feriado — sem confissões",
      startDate: "2026-12-03",
      endDate: "2026-12-03",
      mode: "cancel",
      scope: { types: ["confession"], communityId: MATRIZ },
      items: [],
      active: true,
      createdAt: new Date("2026-11-10T12:00:00.000Z"),
    };

    const thursday = resolveSchedule("2026-12-03", REGULAR_ENTRIES, [
      holidayCancel,
    ]);
    expect(thursday).toHaveLength(1);
    expect(thursday[0]?.type).toBe("mass");
  });

  it("resolve precedência entre duas exceções sobrepostas (mais específica e período mais curto vence)", () => {
    const broadPeriod: ScheduleExceptionDomain = {
      id: "ex-broad",
      title: "Programação de dezembro",
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      mode: "replace",
      scope: { types: ["mass"] }, // pontuação +1
      items: [
        {
          type: "mass",
          communityId: MATRIZ,
          weekdays: [0],
          slots: [
            { id: "slot-broad", start: "10:00", broadcastPlanned: false },
          ],
          tags: [],
        },
      ],
      active: true,
      createdAt: new Date("2026-11-01T12:00:00.000Z"),
    };

    const specificMatriz: ScheduleExceptionDomain = {
      id: "ex-specific",
      title: "Festa na Matriz",
      startDate: "2026-12-06",
      endDate: "2026-12-06",
      mode: "replace",
      scope: { types: ["mass"], communityId: MATRIZ }, // pontuação +3 (vence)
      items: [
        {
          type: "mass",
          communityId: MATRIZ,
          weekdays: [0],
          slots: [{ id: "slot-spec", start: "09:30", broadcastPlanned: true }],
          tags: [],
        },
      ],
      active: true,
      createdAt: new Date("2026-11-02T12:00:00.000Z"),
    };

    const result = resolveSchedule("2026-12-06", REGULAR_ENTRIES, [
      specificMatriz,
      broadPeriod,
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]?.exceptionId).toBe("ex-specific");
    expect(result[0]?.slots[0]?.start).toBe("09:30");
  });

  it("ignora exceção inativa e respeita weekdays restrito", () => {
    const inactiveEx: ScheduleExceptionDomain = {
      id: "ex-inactive",
      title: "Cancelada",
      startDate: "2026-11-22",
      endDate: "2026-11-22",
      mode: "cancel",
      scope: { types: [] },
      items: [],
      active: false,
      createdAt: new Date("2026-11-01T12:00:00.000Z"),
    };

    const weekdaysOnlyMonday: ScheduleExceptionDomain = {
      id: "ex-mon-only",
      title: "Só segunda",
      startDate: "2026-11-22",
      endDate: "2026-11-24",
      mode: "add",
      scope: { types: ["mass"], communityId: MATRIZ },
      items: [
        {
          type: "mass",
          communityId: MATRIZ,
          weekdays: [1], // segunda apenas
          slots: [{ id: "slot-mon", start: "19:00", broadcastPlanned: false }],
          tags: [],
        },
      ],
      active: true,
      createdAt: new Date("2026-11-01T12:00:00.000Z"),
    };

    // Domingo 2026-11-22: exceção inativa ignorada e exceção de segunda não adiciona
    const sunday = resolveSchedule("2026-11-22", REGULAR_ENTRIES, [
      inactiveEx,
      weekdaysOnlyMonday,
    ]);
    expect(sunday).toHaveLength(2);
    expect(sunday.every((item) => !item.isException)).toBe(true);

    // Segunda 2026-11-23: adiciona item da segunda
    const monday = resolveSchedule("2026-11-23", REGULAR_ENTRIES, [
      weekdaysOnlyMonday,
    ]);
    expect(monday).toHaveLength(1);
    expect(monday[0]?.isException).toBe(true);
    expect(monday[0]?.slots[0]?.start).toBe("19:00");
  });
});
