import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ConflictError, ForbiddenError } from "@/lib/errors";
import { listAuditLogs } from "@/server/audit/audit-service";
import { userRepository } from "@/server/repositories/user.repository";
import {
  createEventOccurrence,
  createEventSeries,
  createNextYearOccurrence,
  seedConfirmedEventSeries,
} from "@/server/services/event-service";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

const PASTORAL_A = "507f1f77bcf86cd799439011";
const PASTORAL_B = "507f1f77bcf86cd799439022";

describe("event-service (E5-1 e UC16)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("cria série, edição, clona edição do próximo ano (UC16) e impede (seriesId, year) duplicado", async () => {
    const admin = await userRepository.create(
      makeUserCreateData({ role: "admin", status: "active" }),
    );

    const series = await createEventSeries(admin, {
      name: "Novena e Festa da Padroeira",
      category: "parish",
      description: "Novena anual",
      typicalMonth: "novembro e dezembro",
      recurring: true,
    });

    const occ2026 = await createEventOccurrence(admin, {
      seriesId: series.id,
      year: 2026,
      startDate: "2026-11-29",
      endDate: "2026-12-08",
      location: "Igreja Matriz",
      status: "confirmed",
      program: [{ dayLabel: "1º dia", items: ["18h45 Terço", "19h30 Missa"] }],
    });

    await expect(
      createEventOccurrence(admin, {
        seriesId: series.id,
        year: 2026,
        status: "to_confirm",
      }),
    ).rejects.toThrowError(ConflictError);

    const occ2027 = await createNextYearOccurrence(admin, series.id, 2026);
    expect(occ2027.year).toBe(2027);
    expect(occ2027.status).toBe("to_confirm");
    expect(occ2027.startDate).toBeUndefined();
    expect(occ2027.location).toBe(occ2026.location);
    expect(occ2027.program).toEqual(occ2026.program);

    const logs = await listAuditLogs(admin);
    expect(logs.total).toBe(3);
  });

  it("bloqueia coordenador de outra pastoral (IDOR) e seed é idempotente", async () => {
    const coordA = makeActor({
      role: "coordinator",
      status: "active",
      pastoralIds: [PASTORAL_A],
    });
    const coordB = makeActor({
      role: "coordinator",
      status: "active",
      pastoralIds: [PASTORAL_B],
    });

    // Coordenador A cria na própria pastoral A
    const seriesA = await createEventSeries(coordA, {
      name: "Encontro da Pastoral A",
      category: "pastoral",
      pastoralId: PASTORAL_A,
      description: "Encontro anual",
    });

    // Coordenador B não cria edição na série da pastoral A
    await expect(
      createEventOccurrence(coordB, {
        seriesId: seriesA.id,
        year: 2027,
        status: "to_confirm",
      }),
    ).rejects.toThrowError(ForbiddenError);

    const count1 = await seedConfirmedEventSeries();
    const count2 = await seedConfirmedEventSeries();
    expect(count1).toBe(8);
    expect(count2).toBe(8);
  });
});
