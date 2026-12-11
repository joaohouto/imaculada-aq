import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "@/lib/errors";
import { listAuditLogs } from "@/server/audit/audit-service";
import { userRepository } from "@/server/repositories/user.repository";
import {
  archivePost,
  createPost,
  getPanelPostById,
  getPublicPostBySlug,
  publishPost,
  unpublishPost,
  updatePost,
} from "@/server/services/post-service";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

const PASTORAL_A = "507f1f77bcf86cd799439011";
const PASTORAL_B = "507f1f77bcf86cd799439022";

describe("post-service (E6-1, UC08, UC12, UC18 e IDOR)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("sanitiza HTML, publica mantendo slug imutável, despublica e arquiva com auditoria", async () => {
    const admin = await userRepository.create(
      makeUserCreateData({ role: "admin", status: "active" }),
    );

    const draft = await createPost(admin, {
      title: "Festa da Imaculada Conceição",
      summary: "Confira a programação completa da novena na Matriz.",
      bodyHtml: `<p>Bem-vindos!</p><script>alert(1)</script>`,
      category: "news",
    });

    expect(draft.status).toBe("draft");
    expect(draft.slug).toBe("festa-da-imaculada-conceicao");
    expect(draft.bodyHtml).not.toContain("<script");
    expect(await getPublicPostBySlug(draft.slug)).toBeNull();

    const published = await publishPost(admin, draft.id);
    expect(published.status).toBe("published");
    expect(published.publishedAt).toBeInstanceOf(Date);
    expect((await getPublicPostBySlug(draft.slug))?.id).toBe(draft.id);

    // Editar título após publicar NÃO muda o slug (imutável)
    const edited = await updatePost(admin, draft.id, {
      title: "Novo Título Após Publicação",
    });
    expect(edited.slug).toBe("festa-da-imaculada-conceicao");

    // Despublicar remove do site público imediatamente (UC18)
    await unpublishPost(admin, draft.id);
    expect(await getPublicPostBySlug(draft.slug)).toBeNull();

    await archivePost(admin, draft.id);

    const logs = await listAuditLogs(admin, { entityType: "post" });
    expect(logs.total).toBe(5);
  });

  it("impede coordenador da pastoral B de ler, editar ou publicar notícia da pastoral A (IDOR)", async () => {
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

    const postA = await createPost(coordA, {
      title: "Encontro da Pastoral A",
      summary: "Resumo do encontro anual da pastoral A.",
      bodyHtml: "<p>Conteúdo da pastoral A</p>",
      category: "news",
      pastoralId: PASTORAL_A,
    });

    await expect(getPanelPostById(coordB, postA.id)).rejects.toThrowError(
      ForbiddenError,
    );
    await expect(
      updatePost(coordB, postA.id, { title: "Tentativa IDOR" }),
    ).rejects.toThrowError(ForbiddenError);
    await expect(publishPost(coordB, postA.id)).rejects.toThrowError(
      ForbiddenError,
    );

    // Coordenador não cria notícia institucional (sem pastoralId)
    await expect(
      createPost(coordA, {
        title: "Institucional",
        summary: "Tentativa sem pastoral vinculada.",
        bodyHtml: "<p>Teste</p>",
        category: "notice",
      }),
    ).rejects.toThrowError(ForbiddenError);
  });
});
