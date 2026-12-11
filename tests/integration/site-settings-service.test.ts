import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError, ValidationError } from "@/lib/errors";
import { listAuditLogs } from "@/server/audit/audit-service";
import { userRepository } from "@/server/repositories/user.repository";
import {
  getSiteSettingsForAdmin,
  updateSiteSettings,
} from "@/server/services/site-settings-service";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("site-settings-service", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("permite admin atualizar configurações e registra AuditLog", async () => {
    const admin = await userRepository.create(
      makeUserCreateData({ role: "admin", status: "active" }),
    );

    const saved = await updateSiteSettings(admin, {
      officialName: "Paróquia Nossa Senhora da Imaculada Conceição",
      aliases: ["Matriz"],
      address: "Centro, Aquidauana-MS",
      phone: "(67) 3241-0000",
      socials: {
        instagram: "https://www.instagram.com/imaculadaconceicao_aq",
        youtube: "https://www.youtube.com/@imaculadaconceicaoms",
      },
      youtubeChannelId: "UC0drZ2N8GyS0KtcTpdG4Rjg",
      livestream: { minutesBefore: 15, minutesAfter: 90 },
      imagePolicyVersion: "1.0",
    });

    expect(saved.phone).toBe("(67) 3241-0000");

    const loaded = await getSiteSettingsForAdmin(admin);
    expect(loaded.phone).toBe("(67) 3241-0000");

    const logs = await listAuditLogs(admin, { entityType: "site_settings" });
    expect(logs.total).toBe(1);
  });

  it("rejeita não-admin e URLs inválidas", async () => {
    const secretary = makeActor({ role: "secretary", status: "active" });
    const admin = makeActor({ role: "admin", status: "active" });

    await expect(getSiteSettingsForAdmin(secretary)).rejects.toThrowError(
      ForbiddenError,
    );
    await expect(
      updateSiteSettings(secretary, {
        officialName: "Paróquia",
      }),
    ).rejects.toThrowError(ForbiddenError);

    await expect(
      updateSiteSettings(admin, {
        officialName: "Paróquia",
        whatsappUrl: "nao-eh-url",
      }),
    ).rejects.toThrowError(ValidationError);
  });
});
