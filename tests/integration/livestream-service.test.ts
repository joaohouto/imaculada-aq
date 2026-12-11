import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "@/lib/errors";
import { listAuditLogs } from "@/server/audit/audit-service";
import { userRepository } from "@/server/repositories/user.repository";
import {
  cancelLivestream,
  getPublicLivestreamContext,
  undoCancelLivestream,
} from "@/server/services/livestream-service";
import { seedConfirmedSchedules } from "@/server/services/schedule-service";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("livestream-service (UC15)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("permite Pascom marcar e desfazer cancelamento de transmissão com auditoria", async () => {
    await seedConfirmedSchedules();
    const admin = await userRepository.create(
      makeUserCreateData({ role: "admin", status: "active" }),
    );
    const pascom = await userRepository.create(
      makeUserCreateData({ role: "pascom", status: "active" }),
    );

    // Domingo 2026-11-29 às 19:30 local (23:30 UTC) -> missa de 19:30 é live
    const duringSundayMass = new Date("2026-11-29T23:30:00.000Z");
    const before = await getPublicLivestreamContext(duringSundayMass);
    expect(before.summary.status).toBe("live");
    if (before.summary.status !== "live") return;

    const slotId = before.summary.slot.id;
    await cancelLivestream(pascom, {
      slotId,
      date: "2026-11-29",
      note: "Sem transmissão hoje",
    });

    const duringCancel = await getPublicLivestreamContext(duringSundayMass);
    expect(duringCancel.summary.status).toBe("cancelled");

    const undone = await undoCancelLivestream(pascom, {
      slotId,
      date: "2026-11-29",
    });
    expect(undone).toBe(true);

    const afterUndo = await getPublicLivestreamContext(duringSundayMass);
    expect(afterUndo.summary.status).toBe("live");

    const logs = await listAuditLogs(admin, {
      entityType: "livestream_override",
    });
    expect(logs.total).toBe(2);
  });

  it("bloqueia coordenador sem permissão para cancelar transmissão", async () => {
    const coord = makeActor({ role: "coordinator", status: "active" });

    await expect(
      cancelLivestream(coord, {
        slotId: "507f1f77bcf86cd799439011",
        date: "2026-11-29",
      }),
    ).rejects.toThrowError(ForbiddenError);
  });
});
