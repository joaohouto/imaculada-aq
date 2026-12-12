import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sacramentFrontmatterSchema } from "@/domain/sacraments/schema";
import {
  buildSacramentFaqJsonLd,
  listAllSacramentPages,
  listDraftSacramentSlugs,
} from "@/lib/sacraments";
import {
  createPost,
  listActiveSacramentNotices,
  listAllActiveSacramentNotices,
  publishPost,
} from "@/server/services/post-service";
import { makeActor } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("Páginas dos Sacramentos e Avisos (docs/11 — E13)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("E13-1 e E13-4: valida todas as 8 páginas de sacramentos no esquema Zod e identifica rascunhos", async () => {
    const pages = await listAllSacramentPages();
    expect(pages).toHaveLength(8);

    const drafts = await listDraftSacramentSlugs();
    expect(drafts.length).toBe(8);

    // Esquema rejeita status 'reviewed' sem reviewedBy / reviewedAt
    const invalidReviewed = sacramentFrontmatterSchema.safeParse({
      slug: "batismo",
      title: "Batismo",
      description: "Descrição válida com mais de dez caracteres.",
      group: "iniciacao",
      need: "Quero batizar meu filho",
      summary: "Resumo válido com mais de dez caracteres.",
      who: "Quem pode receber o sacramento do Batismo.",
      steps: [{ title: "Passo 1", text: "Procurar a secretaria paroquial." }],
      documents: [],
      whenWhere: { text: "Consulte a secretaria paroquial." },
      contact: { usesSecretary: true },
      faq: [],
      learnMore: [],
      status: "reviewed",
    });
    expect(invalidReviewed.success).toBe(false);
  });

  it("E13-6: emite JSON-LD FAQPage somente quando status === 'reviewed' e há FAQ", () => {
    const base = {
      slug: "batismo" as const,
      title: "Batismo",
      description: "Descrição válida com mais de dez caracteres.",
      group: "iniciacao" as const,
      order: 1,
      need: "Quero batizar meu filho",
      summary: "Resumo válido com mais de dez caracteres.",
      who: "Quem pode receber o sacramento do Batismo.",
      steps: [{ title: "Passo 1", text: "Procurar a secretaria paroquial." }],
      documents: [],
      whenWhere: { text: "Consulte a secretaria paroquial." },
      contact: { usesSecretary: true },
      faq: [{ q: "Precisa agendar?", a: "Sim, na secretaria paroquial." }],
      learnMore: [],
    };

    expect(buildSacramentFaqJsonLd({ ...base, status: "draft" })).toBeNull();

    const jsonLd = buildSacramentFaqJsonLd({
      ...base,
      status: "reviewed",
      reviewedBy: "Pe. Celso",
      reviewedAt: "2026-12-12",
    });
    expect(jsonLd?.["@type"]).toBe("FAQPage");
  });

  it("E13-5: exibe avisos ativos do sacramento e oculta expirados, despublicados e de outro sacramento", async () => {
    const admin = makeActor({ role: "admin", status: "active" });

    const activeCrisma = await createPost(admin, {
      title: "Inscrições Crisma abertas",
      summary: "Inscrições abertas até 20/02 na secretaria paroquial.",
      bodyHtml: "<p>Procure a secretaria.</p>",
      category: "notice",
      sacramentSlug: "crisma",
      expiresAt: "2027-02-20",
    });
    await publishPost(admin, activeCrisma.id);

    const expiredCrisma = await createPost(admin, {
      title: "Inscrições Crisma encerradas",
      summary: "Turma anterior já encerrada na secretaria.",
      bodyHtml: "<p>Encerrada.</p>",
      category: "notice",
      sacramentSlug: "crisma",
      expiresAt: "2026-12-01",
    });
    await publishPost(admin, expiredCrisma.id);

    const otherSacrament = await createPost(admin, {
      title: "Curso de noivos",
      summary: "Preparação matrimonial na Igreja Matriz.",
      bodyHtml: "<p>Noivos.</p>",
      category: "notice",
      sacramentSlug: "matrimonio",
      expiresAt: "2027-03-01",
    });
    await publishPost(admin, otherSacrament.id);

    // Rascunho (não publicado) não aparece
    await createPost(admin, {
      title: "Rascunho Crisma",
      summary: "Aviso ainda em rascunho não deve aparecer.",
      bodyHtml: "<p>Rascunho.</p>",
      category: "notice",
      sacramentSlug: "crisma",
      expiresAt: "2027-03-01",
    });

    const crismaNotices = await listActiveSacramentNotices(
      "crisma",
      "2026-12-12",
    );
    expect(crismaNotices.map((n) => n.title)).toEqual([
      "Inscrições Crisma abertas",
    ]);

    const allActive = await listAllActiveSacramentNotices("2026-12-12");
    expect(allActive.map((n) => n.title).sort()).toEqual([
      "Curso de noivos",
      "Inscrições Crisma abertas",
    ]);
  });
});
