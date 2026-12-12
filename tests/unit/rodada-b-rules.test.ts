import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  findNextScheduledDay,
  resolveSchedule,
} from "@/domain/schedule/resolve-schedule";
import {
  formatIsoInstantLongPtBr,
  toParishBrDateFromIso,
} from "@/domain/time/civil-date";
import { extractCoordinatesFromGoogleMapsUrl } from "@/domain/validation/google-maps";
import { isValidWhatsAppUrl } from "@/domain/validation/whatsapp";
import { assertNoPublicContentTodos } from "@/lib/production-gate";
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

  it("R1-10: extrai coordenadas de links comuns do Google Maps sem acesso de rede", () => {
    expect(
      extractCoordinatesFromGoogleMapsUrl(
        "https://www.google.com/maps/@-20.4712,-55.7871,17z",
      ),
    ).toEqual({ lat: -20.4712, lng: -55.7871 });

    expect(
      extractCoordinatesFromGoogleMapsUrl(
        "https://www.google.com/maps/place/Igreja+Matriz/@-20.47,-55.78,17z/data=!3m1!1e3!4m5!3m4!1s0x0:0x0!8m2!3d-20.47125!4d-55.78715",
      ),
    ).toEqual({ lat: -20.47125, lng: -55.78715 });

    expect(
      extractCoordinatesFromGoogleMapsUrl(
        "https://maps.google.com/?q=-20.4712,-55.7871",
      ),
    ).toEqual({ lat: -20.4712, lng: -55.7871 });

    expect(
      extractCoordinatesFromGoogleMapsUrl("https://example.com"),
    ).toBeNull();
  });

  it("R1-16: encontra o próximo dia com horários quando hoje não tem celebrações", () => {
    const entries = [
      {
        id: "dom-1",
        type: "mass" as const,
        weekday: 0,
        communityId: "matriz",
        slots: [
          { id: "s1", start: "08:30", broadcastPlanned: false },
          { id: "s2", start: "19:30", broadcastPlanned: true },
        ],
        tags: [],
        active: true,
      },
    ];
    // 2026-12-12 é sábado; próximo dia com missa é domingo 2026-12-13 (offset 1)
    const next = findNextScheduledDay("2026-12-12", entries, []);
    expect(next?.date).toBe("2026-12-13");
    expect(next?.offsetDays).toBe(1);
    expect(next?.items[0]?.slots.map((s) => s.start)).toEqual([
      "08:30",
      "19:30",
    ]);
  });

  it("R1-18: portão de produção falha se houver TODO(conteudo) ou ContentPending em rota pública", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gate-test-"));
    try {
      const contentDir = path.join(tmpDir, "src/content");
      fs.mkdirSync(contentDir, { recursive: true });
      fs.writeFileSync(
        path.join(contentDir, "teste.mdx"),
        "# Teste\n\nTODO(conteudo): confirmar horário.\n",
      );
      expect(() => assertNoPublicContentTodos(tmpDir)).toThrowError(
        /Portão de produção falhou/,
      );

      fs.writeFileSync(
        path.join(contentDir, "teste.mdx"),
        "# Teste\n\nConteúdo revisado e aprovado.\n",
      );
      expect(() => assertNoPublicContentTodos(tmpDir)).not.toThrow();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
