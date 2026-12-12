import { describe, expect, it } from "vitest";
import {
  livestreamState,
  nextBroadcast,
  resolveCurrentLivestream,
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

describe("livestreamState e nextBroadcast (ADR-0010)", () => {
  it("retorna not_planned quando broadcastPlanned é false", () => {
    const state = livestreamState({
      now: new Date("2026-11-29T12:30:00.000Z"),
      date: "2026-11-29",
      slot: UNPLANNED_SLOT,
      settings: SETTINGS,
    });
    expect(state).toBe("not_planned");
  });

  it("respeita bordas inclusivas da janela (start - 15 min até start + 90 min) e transições de 1 minuto", () => {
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

  it("nextBroadcast pula dias sem transmissão e encontra a próxima faixa prevista", () => {
    const days: ResolvedBroadcastDay[] = [
      {
        date: "2026-11-29",
        items: [
          {
            source: "regular",
            isException: false,
            type: "mass",
            slots: [UNPLANNED_SLOT],
            tags: [],
          },
        ],
      },
      { date: "2026-11-30", items: [] },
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

    const now = new Date("2026-11-29T22:00:00.000Z");
    const next = nextBroadcast(now, days, SETTINGS);
    expect(next?.date).toBe("2026-12-03");
    expect(next?.slot.id).toBe("slot-thu-1930");

    const current = resolveCurrentLivestream(now, days, SETTINGS);
    expect(current.status).toBe("none");
    if (current.status === "none") {
      expect(current.next?.date).toBe("2026-12-03");
    }
  });
});
