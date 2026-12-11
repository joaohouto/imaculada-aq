import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError, ValidationError } from "@/lib/errors";
import { listAuditLogs } from "@/server/audit/audit-service";
import { communityRepository } from "@/server/repositories/community.repository";
import { userRepository } from "@/server/repositories/user.repository";
import {
  createScheduleEntry,
  createScheduleException,
  getPanelScheduleBundle,
  seedConfirmedSchedules,
  setScheduleEntryActive,
  setScheduleExceptionActive,
} from "@/server/services/schedule-service";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("schedule-service e seed confirmado (E3)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("seedConfirmedSchedules é idempotente e cadastra comunidades e horários confirmados", async () => {
    const first = await seedConfirmedSchedules();
    expect(first.communitiesCount).toBe(5);
    expect(first.entriesSeeded).toBe(8);

    const second = await seedConfirmedSchedules();
    expect(second.communitiesCount).toBe(5);
    expect(second.entriesSeeded).toBe(0);
  });

  it("permite secretaria/liturgia criar horários e exceções com auditoria e rejeita endDate < startDate", async () => {
    await seedConfirmedSchedules();
    const matriz = await communityRepository.findBySlug("igreja-matriz");
    expect(matriz).not.toBeNull();

    const admin = await userRepository.create(
      makeUserCreateData({ role: "admin", status: "active" }),
    );
    const secretary = await userRepository.create(
      makeUserCreateData({ role: "secretary", status: "active" }),
    );

    const entry = await createScheduleEntry(secretary, {
      type: "visit",
      weekday: 6,
      communityId: matriz!.id,
      slots: [{ start: "09:00", end: "11:30", broadcastPlanned: false }],
      tags: [],
    });
    expect(entry.type).toBe("visit");

    await setScheduleEntryActive(secretary, entry.id, false);

    // endDate < startDate deve ser rejeitado pelo Zod
    await expect(
      createScheduleException(secretary, {
        title: "Período inválido",
        startDate: "2026-12-08",
        endDate: "2026-12-01",
        mode: "cancel",
        scope: { types: ["mass"] },
        items: [],
      }),
    ).rejects.toThrowError(ValidationError);

    const ex = await createScheduleException(secretary, {
      title: "Novena da Padroeira",
      startDate: "2026-11-29",
      endDate: "2026-12-08",
      mode: "add",
      scope: { types: ["mass"], communityId: matriz!.id },
      items: [
        {
          type: "mass",
          communityId: matriz!.id,
          weekdays: [],
          slots: [
            { start: "18:45", label: "Terço Mariano", broadcastPlanned: false },
          ],
          tags: [],
        },
      ],
    });
    expect(ex.title).toBe("Novena da Padroeira");

    await setScheduleExceptionActive(secretary, ex.id, false);

    const bundle = await getPanelScheduleBundle(secretary);
    expect(bundle.exceptions).toHaveLength(1);
    expect(bundle.exceptions[0]?.active).toBe(false);

    const logs = await listAuditLogs(admin);
    expect(logs.total).toBe(4);
  });

  it("bloqueia papéis sem permissão (pascom e coordinator)", async () => {
    const pascom = makeActor({ role: "pascom", status: "active" });
    const coord = makeActor({ role: "coordinator", status: "active" });

    await expect(getPanelScheduleBundle(pascom)).rejects.toThrowError(
      ForbiddenError,
    );
    await expect(
      createScheduleException(coord, {
        title: "Tentativa",
        startDate: "2026-12-01",
        endDate: "2026-12-01",
        mode: "cancel",
        scope: { types: ["mass"] },
        items: [],
      }),
    ).rejects.toThrowError(ForbiddenError);
  });
});
