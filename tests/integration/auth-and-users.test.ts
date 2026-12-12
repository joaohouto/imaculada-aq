import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";
import { listAuditLogs } from "@/server/audit/audit-service";
import { authenticateGoogleProfile } from "@/server/auth/authenticate";
import { userRepository } from "@/server/repositories/user.repository";
import {
  deactivateUser,
  deleteUser,
  inviteUser,
  listUsers,
  reactivateUser,
  updateUserAccess,
} from "@/server/services/user-service";
import { makeActor } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("Autenticação (ADR-0004) e gestão de usuários", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  describe("authenticateGoogleProfile", () => {
    it("cria apenas o primeiro administrador via ADMIN_EMAILS", async () => {
      const first = await authenticateGoogleProfile(
        {
          sub: "sub-admin-1",
          email: "primeiro.admin@paroquia.org.br",
          emailVerified: true,
          name: "Primeiro Admin",
        },
        {
          adminEmails: [
            "primeiro.admin@paroquia.org.br",
            "segundo.admin@paroquia.org.br",
          ],
        },
      );

      expect(first.ok).toBe(true);
      if (first.ok) {
        expect(first.user.role).toBe("admin");
        expect(first.user.status).toBe("active");
        expect(first.user.googleSub).toBe("sub-admin-1");
      }

      // Segundo e-mail em ADMIN_EMAILS não cria novo admin automaticamente
      const second = await authenticateGoogleProfile(
        {
          sub: "sub-admin-2",
          email: "segundo.admin@paroquia.org.br",
          emailVerified: true,
          name: "Segundo Admin",
        },
        {
          adminEmails: [
            "primeiro.admin@paroquia.org.br",
            "segundo.admin@paroquia.org.br",
          ],
        },
      );

      expect(second).toEqual({ ok: false, reason: "not_allowed" });
    });

    it("recusa e-mail desconhecido e e-mail não verificado gravando login_denied", async () => {
      const admin = await userRepository.create({
        email: "admin@paroquia.org.br",
        name: "Admin",
        role: "admin",
        pastoralIds: [],
        status: "active",
      });

      const unknown = await authenticateGoogleProfile(
        {
          sub: "sub-unknown",
          email: "desconhecido@example.com",
          emailVerified: true,
          name: "Desconhecido",
        },
        { adminEmails: [] },
      );
      expect(unknown).toEqual({ ok: false, reason: "not_allowed" });

      const unverified = await authenticateGoogleProfile(
        {
          sub: "sub-unverified",
          email: "admin@paroquia.org.br",
          emailVerified: false,
          name: "Admin",
        },
        { adminEmails: [] },
      );
      expect(unverified).toEqual({ ok: false, reason: "email_not_verified" });

      const logs = await listAuditLogs(admin, { action: "login_denied" });
      expect(logs.total).toBe(2);
      // Não vaza o e-mail cru no log
      expect(logs.items[0]?.entityId).not.toContain("@");
      expect(logs.items[1]?.entityId).not.toContain("@");
    });

    it("ativa convidado no primeiro login, grava googleSub e casa por googleSub mesmo se e-mail mudar", async () => {
      const invited = await userRepository.create({
        email: "pascom@paroquia.org.br",
        name: "Voluntário Pascom",
        role: "pascom",
        pastoralIds: [],
        status: "invited",
      });

      const firstLogin = await authenticateGoogleProfile(
        {
          sub: "google-sub-pascom-1",
          email: "pascom@paroquia.org.br",
          emailVerified: true,
          name: "Voluntário Pascom",
        },
        { adminEmails: [] },
      );

      expect(firstLogin.ok).toBe(true);
      if (firstLogin.ok) {
        expect(firstLogin.user.id).toBe(invited.id);
        expect(firstLogin.user.status).toBe("active");
        expect(firstLogin.user.googleSub).toBe("google-sub-pascom-1");
      }

      // Login posterior com e-mail alterado no Google, mas mesmo googleSub
      const renamedEmailLogin = await authenticateGoogleProfile(
        {
          sub: "google-sub-pascom-1",
          email: "outro.email@gmail.com",
          emailVerified: true,
          name: "Voluntário Pascom",
        },
        { adminEmails: [] },
      );

      expect(renamedEmailLogin.ok).toBe(true);
      if (renamedEmailLogin.ok) {
        expect(renamedEmailLogin.user.id).toBe(invited.id);
      }
    });

    it("bloqueia usuário desativado gravando login_denied", async () => {
      const disabled = await userRepository.create({
        email: "desativado@paroquia.org.br",
        name: "Ex-voluntário",
        role: "secretary",
        pastoralIds: [],
        status: "disabled",
        googleSub: "sub-disabled",
      });

      const result = await authenticateGoogleProfile(
        {
          sub: "sub-disabled",
          email: disabled.email,
          emailVerified: true,
          name: disabled.name,
        },
        { adminEmails: [] },
      );

      expect(result).toEqual({ ok: false, reason: "disabled" });
    });
  });

  describe("user-service (UC11, UC19)", () => {
    it("permite admin convidar, atualizar, desativar e reativar com auditoria", async () => {
      const admin = await userRepository.create({
        email: "admin@paroquia.org.br",
        name: "Admin",
        role: "admin",
        pastoralIds: [],
        status: "active",
      });

      const invited = await inviteUser(admin, {
        email: "coord@paroquia.org.br",
        name: "Coordenador",
        role: "coordinator",
        pastoralIds: ["507f1f77bcf86cd799439011"],
      });
      expect(invited.status).toBe("invited");

      const updated = await updateUserAccess(admin, invited.id, {
        role: "pascom",
        pastoralIds: [],
      });
      expect(updated.role).toBe("pascom");

      const deactivated = await deactivateUser(admin, invited.id);
      expect(deactivated.status).toBe("disabled");

      const reactivated = await reactivateUser(admin, invited.id);
      expect(reactivated.status).toBe("invited");

      const allUsers = await listUsers(admin);
      expect(allUsers.length).toBe(2);

      const logs = await listAuditLogs(admin, { entityType: "user" });
      expect(logs.total).toBe(4);
    });

    it("bloqueia não-admin, auto-desativação, conflito de e-mail e usuário inexistente", async () => {
      const admin = await userRepository.create({
        email: "admin@paroquia.org.br",
        name: "Admin",
        role: "admin",
        pastoralIds: [],
        status: "active",
      });
      const secretary = makeActor({ role: "secretary", status: "active" });

      await expect(listUsers(secretary)).rejects.toThrowError(ForbiddenError);
      await expect(
        inviteUser(secretary, {
          email: "x@teste.local",
          name: "X",
          role: "pascom",
        }),
      ).rejects.toThrowError(ForbiddenError);

      await expect(deactivateUser(admin, admin.id)).rejects.toThrowError(
        ValidationError,
      );

      await expect(
        inviteUser(admin, {
          email: "admin@paroquia.org.br",
          name: "Duplicado",
          role: "secretary",
        }),
      ).rejects.toThrowError(ConflictError);

      await expect(
        deactivateUser(admin, "507f1f77bcf86cd799439099"),
      ).rejects.toThrowError(NotFoundError);
    });

    it("R1-06 e R1-07: impede desativar, rebaixar ou excluir o último admin ativo e grava snapshot ao excluir", async () => {
      const onlyAdmin = await userRepository.create({
        email: "unico.admin@paroquia.org.br",
        name: "Único Admin",
        role: "admin",
        pastoralIds: [],
        status: "active",
      });

      const syntheticOtherAdmin = makeActor({
        role: "admin",
        status: "active",
      });

      // Mesmo que outro ator tente desativar, rebaixar ou excluir o último admin ativo no banco, é bloqueado
      await expect(
        deactivateUser(syntheticOtherAdmin, onlyAdmin.id),
      ).rejects.toThrowError(ValidationError);

      await expect(
        updateUserAccess(syntheticOtherAdmin, onlyAdmin.id, {
          role: "secretary",
          pastoralIds: [],
        }),
      ).rejects.toThrowError(ValidationError);

      await expect(
        deleteUser(syntheticOtherAdmin, onlyAdmin.id),
      ).rejects.toThrowError(ValidationError);

      // Convida um usuário comum e exclui com snapshot no AuditLog
      const tempUser = await inviteUser(onlyAdmin, {
        email: "temp@paroquia.org.br",
        name: "Temp",
        role: "pascom",
        pastoralIds: [],
      });

      const deleted = await deleteUser(onlyAdmin, tempUser.id);
      expect(deleted.email).toBe("temp@paroquia.org.br");

      const logs = await listAuditLogs(onlyAdmin, {
        entityType: "user",
        action: "delete",
      });
      expect(logs.total).toBe(1);
      expect(logs.items[0]?.snapshot).toMatchObject({
        email: "temp@paroquia.org.br",
        role: "pascom",
      });
    });
  });
});
