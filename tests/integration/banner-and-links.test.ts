import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "@/lib/errors";
import { userRepository } from "@/server/repositories/user.repository";
import {
  createBanner,
  createLinkItem,
  listActiveBanners,
  listPublicLinkItems,
  updateLinkItemOrder,
} from "@/server/services/banner-link-service";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("Banner e LinkItem (E9-1 e E9-2)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("exibe banner apenas dentro do período e some sozinho após endDate", async () => {
    const pascom = await userRepository.create(
      makeUserCreateData({ role: "pascom", status: "active" }),
    );

    await createBanner(pascom, {
      text: "Secretaria fechada no feriado.",
      tone: "alert",
      startDate: "2026-12-08",
      endDate: "2026-12-08",
    });

    expect(await listActiveBanners("2026-12-07")).toHaveLength(0);
    expect(await listActiveBanners("2026-12-08")).toHaveLength(1);
    expect(await listActiveBanners("2026-12-09")).toHaveLength(0);
  });

  it("ordena linktree, filtra por período e bloqueia papéis sem permissão", async () => {
    const pascom = await userRepository.create(
      makeUserCreateData({ role: "pascom", status: "active" }),
    );
    const secretary = makeActor({ role: "secretary", status: "active" });

    const first = await createLinkItem(pascom, {
      label: "Segundo inicialmente",
      url: "/agenda",
      order: 2,
    });
    await createLinkItem(pascom, {
      label: "Primeiro inicialmente",
      url: "/horarios",
      order: 1,
    });
    await createLinkItem(pascom, {
      label: "Expirado",
      url: "/fotos",
      order: 0,
      startDate: "2026-01-01",
      endDate: "2026-01-31",
    });

    const beforeReorder = await listPublicLinkItems("2026-12-10");
    expect(beforeReorder.map((i) => i.label)).toEqual([
      "Primeiro inicialmente",
      "Segundo inicialmente",
    ]);

    await updateLinkItemOrder(pascom, first.id, 0);
    const afterReorder = await listPublicLinkItems("2026-12-10");
    expect(afterReorder.map((i) => i.label)).toEqual([
      "Segundo inicialmente",
      "Primeiro inicialmente",
    ]);

    await expect(
      createLinkItem(secretary, { label: "Negado", url: "/horarios" }),
    ).rejects.toThrowError(ForbiddenError);
  });
});
