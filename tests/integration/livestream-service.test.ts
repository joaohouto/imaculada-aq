import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { getPublicLivestreamContext } from "@/server/services/livestream-service";
import { seedConfirmedSchedules } from "@/server/services/schedule-service";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("livestream-service (ADR-0010)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("detecta transmissão prevista na janela e próxima transmissão fora da janela", async () => {
    await seedConfirmedSchedules();

    // Domingo 2026-11-29 às 19:30 local (23:30 UTC) -> missa de 19:30 está na janela
    const duringSundayMass = new Date("2026-11-29T23:30:00.000Z");
    const liveCtx = await getPublicLivestreamContext(duringSundayMass);
    expect(liveCtx.summary.status).toBe("live");

    // Domingo 2026-11-29 às 15:00 local (19:00 UTC) -> fora da janela, próxima às 19:30
    const beforeMass = new Date("2026-11-29T19:00:00.000Z");
    const upcomingCtx = await getPublicLivestreamContext(beforeMass);
    expect(upcomingCtx.summary.status).toBe("none");
    if (upcomingCtx.summary.status === "none") {
      expect(upcomingCtx.summary.next?.date).toBe("2026-11-29");
      expect(upcomingCtx.summary.next?.slot.start).toBe("19:30");
    }
  });
});
