import { describe, expect, it } from "vitest";
import {
  livestreamState,
  nextBroadcast,
  resolveCurrentLivestream,
  type LivestreamOverrideDomain,
  type ResolvedBroadcastDay,
} from "@/domain/livestream/livestream-state";
import type { TimeSlotDomain } from "@/domain/schedule/resolve-schedule";

const SETTINGS = { minutesBefore: 15, minutesAfter: 90 } as const;

const PLANNED_SLOT: TimeSlotDomain = {
  id: "slot-sun-1930",
  start: "19:30",
  label: "Missa Dominical",
  broadcastPlanned: true,
};

const UNPLANNED_SLOT: TimeSlotDomain = {
  id: "slot-sun-0830",
  start: "08:30",
  broadcastPlanned: false,
};

describe("livestreamState e nextBroadcast (docs/03 e docs/05)", () => {
  it("retorna not_planned quando broadcastPlanned é false", () => {
    const state = livestreamState({
      now: new Date("2026-11-29T12:30:00.000Z"),
      date: "2026-11-29",
      slot: UNPLANNED_SLOT,
      settings: SETTINGS,
    });
    expect(state).toBe("not_planned");
  });

  it("retorna cancelled quando há override para o mesmo slotId e data, e ignora override de outro dia", () => {
    const sameDayOverride: LivestreamOverrideDomain = {
      slotId: PLANNED_SLOT.id,
      date: "2026-11-29",
      status: "cancelled",
      note: "Sem internet na Matriz",
    };

    const otherDayOverride: LivestreamOverrideDomain = {
      slotId: PLANNED_SLOT.id,
      date: "2026-12-06",
      status: "cancelled",
    };

    // 2026-11-29 19:30 em Campo Grande = 2026-11-29T23:30:00Z
    const duringMass = new Date("2026-11-29T23:30:00.000Z");

    expect(
      livestreamState({
        now: duringMass,
        date: "2026-11-29",
        slot: PLANNED_SLOT,
        override: sameDayOverride,
        settings: SETTINGS,
      }),
    ).toBe("cancelled");

    expect(
      livestreamState({
        now: duringMass,
        date: "2026-11-29",
        slot: PLANNED_SLOT,
        override: otherDayOverride,
        settings: SETTINGS,
      }),
    ).toBe("live");
  });

  it("respeita bordas inclusivas da janela (start - 15 min até start + 90 min) e transições de 1 minuto", () => {
    // 2026-11-29 19:30 Campo Grande = 23:30 UTC
    // Início da janela: 19:15 local = 23:15 UTC
    // Fim da janela: 21:00 local = 2026-11-30T01:00 UTC (virada de dia em UTC!)
    expect(
      livestreamState({
        now: new Date("2026-11-29T23:14:00.000Z"),
        date: "2026-11-29",
        slot: PLANNED_SLOT,
        settings: SETTINGS,
      }),
    ).toBe("upcoming");

    expect(
      livestreamState({
        now: new Date("2026-11-29T23:15:00.000Z"),
        date: "2026-11-29",
        slot: PLANNED_SLOT,
        settings: SETTINGS,
      }),
    ).toBe("live");

    expect(
      livestreamState({
        now: new Date("2026-11-30T01:00:00.000Z"),
        date: "2026-11-29",
        slot: PLANNED_SLOT,
        settings: SETTINGS,
      }),
    ).toBe("live");

    expect(
      livestreamState({
        now: new Date("2026-11-30T01:01:00.000Z"),
        date: "2026-11-29",
        slot: PLANNED_SLOT,
        settings: SETTINGS,
      }),
    ).toBe("ended");
  });

  it("trata virada de dia local corretamente (missa às 23:00 terminando após meia-noite local)", () => {
    const vigilSlot: TimeSlotDomain = {
      id: "slot-vigil-2300",
      start: "23:00",
      broadcastPlanned: true,
    };
    // 2026-12-24 23:00 Campo Grande = 2026-12-25T03:00Z
    // +90 min = 2026-12-25 00:30 Campo Grande = 2026-12-25T04:30Z
    expect(
      livestreamState({
        now: new Date("2026-12-25T04:15:00.000Z"),
        date: "2026-12-24",
        slot: vigilSlot,
        settings: SETTINGS,
      }),
    ).toBe("live");

    expect(
      livestreamState({
        now: new Date("2026-12-25T04:31:00.000Z"),
        date: "2026-12-24",
        slot: vigilSlot,
        settings: SETTINGS,
      }),
    ).toBe("ended");
  });

  it("nextBroadcast pula dias sem transmissão e ignora faixas canceladas", () => {
    const days: ResolvedBroadcastDay[] = [
      {
        date: "2026-11-29",
        items: [
          {
            source: "regular",
            isException: false,
            type: "mass",
            slots: [UNPLANNED_SLOT, PLANNED_SLOT],
            tags: [],
          },
        ],
      },
      { date: "2026-11-30", items: [] },
      { date: "2026-12-01", items: [] },
      { date: "2026-12-02", items: [] },
      {
        date: "2026-12-03",
        items: [
          {
            source: "regular",
            isException: false,
            type: "mass",
            slots: [
              {
                id: "slot-thu-1930",
                start: "19:30",
                label: "Missa do Santíssimo",
                broadcastPlanned: true,
              },
            ],
            tags: ["adoration_after_communion"],
          },
        ],
      },
    ];

    // Domingo 18:00 local (22:00 UTC), mas domingo 19:30 foi cancelado -> pula para quinta 2026-12-03!
    const now = new Date("2026-11-29T22:00:00.000Z");
    const overrides: LivestreamOverrideDomain[] = [
      { slotId: PLANNED_SLOT.id, date: "2026-11-29", status: "cancelled" },
    ];

    const next = nextBroadcast(now, days, overrides, SETTINGS);
    expect(next?.date).toBe("2026-12-03");
    expect(next?.slot.id).toBe("slot-thu-1930");

    // E resolveCurrentLivestream reporta cancelled hoje + next de quinta
    const current = resolveCurrentLivestream(now, days, overrides, SETTINGS);
    expect(current.status).toBe("cancelled");
    if (current.status === "cancelled") {
      expect(current.next?.date).toBe("2026-12-03");
    }
  });
});
