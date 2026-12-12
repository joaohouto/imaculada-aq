import { describe, expect, it } from "vitest";
import { resolveSchedule } from "@/domain/schedule/resolve-schedule";
import {
  formatIsoInstantLongPtBr,
  toParishBrDateFromIso,
} from "@/domain/time/civil-date";
import { isValidWhatsAppUrl } from "@/domain/validation/whatsapp";
import { createLinkItemSchema } from "@/server/schemas/banner-link.schema";
import { timeSlotInputSchema } from "@/server/schemas/schedule.schema";
import { siteSettingsUpdateSchema } from "@/server/schemas/site-settings.schema";

describe("Rodada B — R1-03, R1-04 e R1-05", () => {
  it("R1-03: converte published do RSS do YouTube para America/Campo_Grande antes de extrair a data", () => {
    // 2026-12-12T01:30:00Z = 2026-12-11 21:30 em Aquidauana-MS (-04:00)
    expect(toParishBrDateFromIso("2026-12-12T01:30:00+00:00")).toBe(
      "11/12/2026",
    );
    expect(formatIsoInstantLongPtBr("2026-12-12T01:30:00+00:00")).toContain(
      "11 de dezembro de 2026",
    );
  });

  it("R1-04: ordena horários numericamente (08:30, 18:00, 19:30) e rejeita 8:30 ou start >= end", () => {
    expect(
      timeSlotInputSchema.safeParse({ start: "8:30", broadcastPlanned: false })
        .success,
    ).toBe(false);
    expect(
      timeSlotInputSchema.safeParse({
        start: "19:30",
        end: "18:00",
        broadcastPlanned: false,
      }).success,
    ).toBe(false);
    expect(
      timeSlotInputSchema.safeParse({
        start: "08:30",
        end: "11:00",
        broadcastPlanned: false,
      }).success,
    ).toBe(true);

    const resolved = resolveSchedule(
      "2026-12-06", // domingo
      [
        {
          id: "e1",
          type: "mass",
          weekday: 0,
          communityId: "c1",
          slots: [
            { id: "s1", start: "19:30", broadcastPlanned: true },
            { id: "s2", start: "08:30", broadcastPlanned: false },
            { id: "s3", start: "18:00", broadcastPlanned: false },
          ],
          tags: [],
          active: true,
        },
      ],
      [],
    );

    expect(resolved[0]?.slots.map((s) => s.start)).toEqual([
      "08:30",
      "18:00",
      "19:30",
    ]);
  });

  it("R1-05: valida links do WhatsApp com 12 a 13 dígitos e rejeita https://wa.me/ vazio", () => {
    expect(isValidWhatsAppUrl("https://wa.me/556799996607")).toBe(true);
    expect(isValidWhatsAppUrl("https://wa.me/5567999996607")).toBe(true);
    expect(isValidWhatsAppUrl("https://wa.me/")).toBe(false);
    expect(isValidWhatsAppUrl("https://wa.me/12345")).toBe(false);

    expect(
      siteSettingsUpdateSchema.safeParse({
        officialName: "Paróquia Teste",
        whatsappUrl: "https://wa.me/",
      }).success,
    ).toBe(false);

    expect(
      createLinkItemSchema.safeParse({
        label: "WhatsApp",
        url: "https://wa.me/",
      }).success,
    ).toBe(false);
  });
});
