import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "@/lib/errors";
import { listAuditLogs, withAudit } from "@/server/audit/audit-service";
import { userRepository } from "@/server/repositories/user.repository";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("audit-service e withAudit", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("registra AuditLog sem IP quando a operação de escrita conclui", async () => {
    const admin = await userRepository.create(
      makeUserCreateData({ role: "admin", status: "active" }),
    );

    const created = await withAudit(
      {
        actorId: admin.id,
        action: "create",
        entityType: "user",
        getEntityId: (user) => user.id,
        getSummary: (user) => `Convite enviado para ${user.email}`,
      },
      () =>
        userRepository.create(
          makeUserCreateData({ email: "novo@teste.local", role: "pascom" }),
        ),
    );

    const logs = await listAuditLogs(admin, { entityType: "user" });
    expect(logs.total).toBe(1);
    expect(logs.items[0]?.actorId).toBe(admin.id);
    expect(logs.items[0]?.entityId).toBe(created.id);
    expect(logs.items[0]?.summary).toContain("novo@teste.local");
    expect("ip" in (logs.items[0] ?? {})).toBe(false);
  });

  it("não registra AuditLog quando a operação de escrita falha", async () => {
    const admin = await userRepository.create(
      makeUserCreateData({ role: "admin", status: "active" }),
    );

    await expect(
      withAudit(
        {
          actorId: admin.id,
          action: "update",
          entityType: "user",
          getEntityId: () => "nao-usado",
          getSummary: () => "Não deve gravar",
        },
        async () => {
          throw new Error("Falha simulada");
        },
      ),
    ).rejects.toThrowError("Falha simulada");

    const logs = await listAuditLogs(admin);
    expect(logs.total).toBe(0);
  });

  it("bloqueia consulta ao log de auditoria para papéis que não são admin", async () => {
    const secretary = makeActor({ role: "secretary", status: "active" });
    const pascom = makeActor({ role: "pascom", status: "active" });
    const disabledAdmin = makeActor({ role: "admin", status: "disabled" });

    await expect(listAuditLogs(secretary)).rejects.toThrowError(ForbiddenError);
    await expect(listAuditLogs(pascom)).rejects.toThrowError(ForbiddenError);
    await expect(listAuditLogs(disabledAdmin)).rejects.toThrowError(
      ForbiddenError,
    );
    await expect(listAuditLogs(null)).rejects.toThrowError(ForbiddenError);
  });
});
