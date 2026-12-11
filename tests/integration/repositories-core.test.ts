import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ConflictError } from "@/lib/errors";
import { auditLogRepository } from "@/server/repositories/audit-log.repository";
import { siteSettingsRepository } from "@/server/repositories/site-settings.repository";
import { userRepository } from "@/server/repositories/user.repository";
import { makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("Repositórios base (User, AuditLog, SiteSettings)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  describe("userRepository", () => {
    it("cria usuário, normaliza e-mail e devolve DTO sem _id", async () => {
      const created = await userRepository.create(
        makeUserCreateData({
          email: "  Secretaria@Paroquia.org.br  ",
          name: "Secretaria Paroquial",
          role: "secretary",
        }),
      );

      expect(created.id).toMatch(/^[a-f0-9]{24}$/);
      expect(created.email).toBe("secretaria@paroquia.org.br");
      expect(created.status).toBe("invited");
      expect("_id" in created).toBe(false);
      expect("__v" in created).toBe(false);

      const found = await userRepository.findByEmail(
        "SECRETARIA@paroquia.org.br",
      );
      expect(found?.id).toBe(created.id);
    });

    it("permite múltiplos usuários sem googleSub (índice esparso) e rejeita e-mail duplicado", async () => {
      await userRepository.create(
        makeUserCreateData({ email: "um@teste.local" }),
      );
      await userRepository.create(
        makeUserCreateData({ email: "dois@teste.local" }),
      );

      await expect(
        userRepository.create(makeUserCreateData({ email: "um@teste.local" })),
      ).rejects.toThrowError(ConflictError);
    });

    it("ativa usuário com googleSub e rejeita googleSub duplicado", async () => {
      const first = await userRepository.create(
        makeUserCreateData({ email: "primeiro@teste.local" }),
      );
      const second = await userRepository.create(
        makeUserCreateData({ email: "segundo@teste.local" }),
      );

      const loginAt = new Date("2026-12-10T15:00:00.000Z");
      const activated = await userRepository.activateWithGoogleSub(
        first.id,
        "google-sub-123",
        loginAt,
      );

      expect(activated?.status).toBe("active");
      expect(activated?.googleSub).toBe("google-sub-123");
      expect(activated?.lastLoginAt).toEqual(loginAt);

      const bySub = await userRepository.findByGoogleSub("google-sub-123");
      expect(bySub?.id).toBe(first.id);

      await expect(
        userRepository.activateWithGoogleSub(
          second.id,
          "google-sub-123",
          loginAt,
        ),
      ).rejects.toThrowError(ConflictError);
    });
  });

  describe("auditLogRepository", () => {
    it("grava eventos sem IP e pagina com filtro por tipo e ação", async () => {
      const actor = await userRepository.create(
        makeUserCreateData({ role: "admin", status: "active" }),
      );

      const first = await auditLogRepository.create({
        actorId: actor.id,
        action: "create",
        entityType: "user",
        entityId: actor.id,
        summary: "Usuário criado",
      });
      await auditLogRepository.create({
        actorId: actor.id,
        action: "update",
        entityType: "site_settings",
        entityId: "default",
        summary: "Telefone atualizado",
      });

      expect("_id" in first).toBe(false);
      expect("ip" in first).toBe(false);

      const filtered = await auditLogRepository.list({
        entityType: "user",
        page: 1,
        pageSize: 10,
      });

      expect(filtered.total).toBe(1);
      expect(filtered.items[0]?.entityType).toBe("user");
      expect(filtered.items[0]?.action).toBe("create");
    });
  });

  describe("siteSettingsRepository", () => {
    it("cria e atualiza documento único devolvendo DTO sem _id", async () => {
      expect(await siteSettingsRepository.get()).toBeNull();

      const saved = await siteSettingsRepository.upsert({
        officialName: "Paróquia Nossa Senhora da Imaculada Conceição",
        aliases: ["Matriz de Aquidauana"],
        address: "Aquidauana-MS",
        phone: "",
        cnpj: "",
        socials: {},
        youtubeChannelId: "UC0drZ2N8GyS0KtcTpdG4Rjg",
        livestream: { minutesBefore: 15, minutesAfter: 90 },
        imagePolicyVersion: "1.0",
      });

      expect(saved.id).toMatch(/^[a-f0-9]{24}$/);
      expect("_id" in saved).toBe(false);

      const updated = await siteSettingsRepository.upsert({
        officialName: "Paróquia Nossa Senhora da Imaculada Conceição",
        aliases: ["Matriz de Aquidauana"],
        address: "Centro, Aquidauana-MS",
        phone: "(67) 0000-0000",
        cnpj: "",
        socials: { instagram: "https://instagram.com/imaculadaconceicao_aq" },
        youtubeChannelId: "UC0drZ2N8GyS0KtcTpdG4Rjg",
        livestream: { minutesBefore: 15, minutesAfter: 90 },
        imagePolicyVersion: "1.0",
      });

      expect(updated.id).toBe(saved.id);
      expect(updated.address).toBe("Centro, Aquidauana-MS");
    });
  });
});
