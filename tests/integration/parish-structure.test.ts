import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "@/lib/errors";
import { userRepository } from "@/server/repositories/user.repository";
import {
  createClergyAssignment,
  createClergyMember,
  getPublicClergyDirectory,
} from "@/server/services/clergy-service";
import {
  createPastoral,
  getPublicPastoralBySlug,
  updatePastoral,
} from "@/server/services/pastoral-service";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("Estrutura paroquial: pastorais (contactConsent) e clero derivado (E8)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("oculta publicContact sem contactConsent e permite coordenador editar apenas a própria pastoral", async () => {
    const secretary = await userRepository.create(
      makeUserCreateData({ role: "secretary", status: "active" }),
    );

    const pascom = await createPastoral(secretary, {
      name: "Pastoral da Comunicação (Pascom)",
      kind: "pastoral",
      description: "Comunicação da paróquia",
      publicContact: "(67) 99999-0000",
      contactConsent: false,
    });

    // Sem consentimento -> contato NUNCA aparece no DTO público
    const publicHidden = await getPublicPastoralBySlug(pascom.slug);
    expect(publicHidden?.publicContact).toBeUndefined();

    // Coordenador da própria pastoral pode editar e conceder consentimento
    const coordOwn = makeActor({
      role: "coordinator",
      status: "active",
      pastoralIds: [pascom.id],
    });
    const coordOther = makeActor({
      role: "coordinator",
      status: "active",
      pastoralIds: ["507f1f77bcf86cd799439099"],
    });

    await expect(
      updatePastoral(coordOther, pascom.id, { description: "IDOR" }),
    ).rejects.toThrowError(ForbiddenError);

    await updatePastoral(coordOwn, pascom.id, { contactConsent: true });
    const publicVisible = await getPublicPastoralBySlug(pascom.slug);
    expect(publicVisible?.publicContact).toBe("(67) 99999-0000");
  });

  it("deriva pároco atual (atribuição aberta) e histórico ordenado por data", async () => {
    const secretary = await userRepository.create(
      makeUserCreateData({ role: "secretary", status: "active" }),
    );

    const antigo = await createClergyMember(secretary, {
      name: "Pe. Anterior",
      congregation: "C.Ss.R.",
    });
    const atual = await createClergyMember(secretary, {
      name: "Pe. Atual",
      congregation: "C.Ss.R.",
    });

    await createClergyAssignment(secretary, {
      clergyId: antigo.id,
      role: "parish_priest",
      startDate: "2020-01-01",
      endDate: "2025-12-31",
    });
    await createClergyAssignment(secretary, {
      clergyId: atual.id,
      role: "parish_priest",
      startDate: "2026-01-01",
    });

    const directory = await getPublicClergyDirectory();
    expect(directory.currentParishPriests).toHaveLength(1);
    expect(directory.currentParishPriests[0]?.clergy.name).toBe("Pe. Atual");
    expect(directory.history).toHaveLength(1);
    expect(directory.history[0]?.clergy.name).toBe("Pe. Anterior");
  });
});
