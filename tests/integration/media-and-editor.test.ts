import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError, ValidationError } from "@/lib/errors";
import {
  createLinkItem,
  listPublicLinkItems,
} from "@/server/services/banner-link-service";
import {
  deleteMediaAsset,
  listMediaAssets,
  registerMediaAsset,
} from "@/server/services/media-service";
import { createPost, publishPost } from "@/server/services/post-service";
import { makeActor } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

describe("Rodada B — Lote 3: Editor (R1-11), Linktree expirado (R1-13) e Mídia (R1-14)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("R1-11: bloqueia publicar notícia com foto de capa sem texto alternativo (alt) e imagem no corpo sem alt", async () => {
    const admin = makeActor({ role: "admin", status: "active" });

    const draftNoCoverAlt = await createPost(admin, {
      title: "Notícia com capa sem alt",
      summary: "Resumo válido com mais de dez caracteres.",
      bodyHtml: "<p>Conteúdo normal.</p>",
      coverPublicId:
        "https://res.cloudinary.com/demo/image/upload/v1/capa.webp",
      category: "news",
    });

    await expect(publishPost(admin, draftNoCoverAlt.id)).rejects.toThrowError(
      ValidationError,
    );

    const draftWithCoverAlt = await createPost(admin, {
      title: "Notícia com capa e alt",
      summary: "Resumo válido com mais de dez caracteres.",
      bodyHtml: "<p>Conteúdo normal.</p>",
      coverPublicId:
        "https://res.cloudinary.com/demo/image/upload/v1/capa.webp",
      coverAlt: "Fachada da Igreja Matriz iluminada à noite",
      category: "news",
    });

    const published = await publishPost(admin, draftWithCoverAlt.id);
    expect(published.status).toBe("published");

    const draftBodyImgNoAlt = await createPost(admin, {
      title: "Notícia com imagem no corpo sem alt",
      summary: "Resumo válido com mais de dez caracteres.",
      bodyHtml:
        '<p>Texto</p><img src="https://res.cloudinary.com/demo/image/upload/v1/body.webp" />',
      category: "news",
    });

    await expect(publishPost(admin, draftBodyImgNoAlt.id)).rejects.toThrowError(
      ValidationError,
    );
  });

  it("R1-13: oculta botões do linktree com data final expirada", async () => {
    const admin = makeActor({ role: "admin", status: "active" });

    await createLinkItem(admin, {
      label: "Botão expirado",
      url: "https://example.com/antigo",
      endDate: "2026-12-08",
      active: true,
    });
    await createLinkItem(admin, {
      label: "Botão vigente",
      url: "/horarios",
      active: true,
    });

    const visible = await listPublicLinkItems("2026-12-12");
    expect(visible.map((v) => v.label)).toEqual(["Botão vigente"]);
  });

  it("R1-14: valida MIME/tamanho no servidor, isola envios de coordenador e bloqueia exclusão de mídia em uso", async () => {
    const admin = makeActor({ role: "admin", status: "active" });
    const coord = makeActor({
      role: "coordinator",
      status: "active",
      pastoralIds: ["507f1f77bcf86cd799439011"],
    });

    // MIME inválido contornando navegador é rejeitado
    await expect(
      registerMediaAsset(admin, {
        publicId: "imaculada/posts/malicioso",
        url: "https://res.cloudinary.com/demo/image/upload/v1/malicioso.pdf",
        folder: "posts",
        mimeType: "application/pdf",
        sizeBytes: 1024,
      }),
    ).rejects.toThrowError(ValidationError);

    // Tamanho acima de 5 MB é rejeitado
    await expect(
      registerMediaAsset(admin, {
        publicId: "imaculada/posts/gigante",
        url: "https://res.cloudinary.com/demo/image/upload/v1/gigante.webp",
        folder: "posts",
        mimeType: "image/webp",
        sizeBytes: 6 * 1024 * 1024,
      }),
    ).rejects.toThrowError(ValidationError);

    const adminAsset = await registerMediaAsset(admin, {
      publicId: "imaculada/posts/usada",
      url: "https://res.cloudinary.com/demo/image/upload/v1/usada.webp",
      folder: "posts",
      mimeType: "image/webp",
      sizeBytes: 42000,
    });

    const coordAsset = await registerMediaAsset(coord, {
      publicId: "imaculada/posts/coord-img",
      url: "https://res.cloudinary.com/demo/image/upload/v1/coord-img.webp",
      folder: "posts",
      mimeType: "image/webp",
      sizeBytes: 18000,
    });

    // Coordenador só vê o próprio envio
    const coordList = await listMediaAssets(coord);
    expect(coordList.map((a) => a.id)).toEqual([coordAsset.id]);

    // Coordenador não pode excluir mídia de outro usuário
    await expect(deleteMediaAsset(coord, adminAsset.id)).rejects.toThrowError(
      ForbiddenError,
    );

    // Vincula adminAsset a uma notícia -> exclusão bloqueada listando a notícia
    await createPost(admin, {
      title: "Notícia usando a imagem",
      summary: "Resumo válido com mais de dez caracteres.",
      bodyHtml: "<p>Corpo da notícia.</p>",
      coverPublicId: adminAsset.url,
      coverAlt: "Capa",
      category: "news",
    });

    await expect(deleteMediaAsset(admin, adminAsset.id)).rejects.toThrowError(
      /Notícia usando a imagem/,
    );

    // Imagem sem uso pode ser excluída normalmente
    const removed = await deleteMediaAsset(coord, coordAsset.id);
    expect(removed.id).toBe(coordAsset.id);
  });
});
