import type { PostCategory } from "@/domain/enums";
import { can, type PermissionUser } from "@/domain/permissions/can";
import type { SacramentSlug } from "@/domain/sacraments/schema";
import { resolveUniqueSlug } from "@/domain/slug/slugify";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { postRepository } from "@/server/repositories/post.repository";
import { sanitizePostHtml } from "@/server/sanitization/sanitize-html";
import {
  createPostSchema,
  updatePostSchema,
  type PostDto,
} from "@/server/schemas/post.schema";

function hasImgWithoutAlt(html: string): boolean {
  const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
  for (const tag of imgTags) {
    const altMatch = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const altValue = (altMatch?.[1] ?? altMatch?.[2] ?? "").trim();
    if (!altValue) {
      return true;
    }
  }
  return false;
}

function assertPublishableAccessibility(post: {
  readonly coverPublicId?: string;
  readonly coverAlt?: string;
  readonly bodyHtml: string;
}): void {
  if (post.coverPublicId && !post.coverAlt?.trim()) {
    throw new ValidationError(
      "Informe o texto alternativo (alt) da foto de capa antes de publicar.",
    );
  }
  if (hasImgWithoutAlt(post.bodyHtml)) {
    throw new ValidationError(
      "Todas as imagens inseridas no texto devem possuir texto alternativo (alt).",
    );
  }
}

export async function listPublicPosts(filter?: {
  readonly category?: PostCategory;
  readonly pinnedOnly?: boolean;
  readonly limit?: number;
}): Promise<PostDto[]> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return [];
  }
  try {
    if (!isDbConnected()) {
      await connectDb();
    }
    return await postRepository.listPublished(filter);
  } catch {
    return [];
  }
}

export async function listActiveSacramentNotices(
  sacramentSlug: SacramentSlug,
  todayCivil: string = toParishCivilDate(new Date()),
  limit = 3,
): Promise<PostDto[]> {
  if (!isDbConnected() && !process.env.MONGODB_URI) return [];
  try {
    if (!isDbConnected()) await connectDb();
    return await postRepository.listPublished({
      sacramentSlug,
      activeOnDate: todayCivil,
      limit,
    });
  } catch {
    return [];
  }
}

export async function listAllActiveSacramentNotices(
  todayCivil: string = toParishCivilDate(new Date()),
  limit = 4,
): Promise<PostDto[]> {
  if (!isDbConnected() && !process.env.MONGODB_URI) return [];
  try {
    if (!isDbConnected()) await connectDb();
    return await postRepository.listPublished({
      anySacrament: true,
      activeOnDate: todayCivil,
      limit,
    });
  } catch {
    return [];
  }
}

export async function getPublicPostBySlug(
  slug: string,
): Promise<PostDto | null> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return null;
  }
  try {
    if (!isDbConnected()) {
      await connectDb();
    }
    return await postRepository.findPublishedBySlug(slug);
  } catch {
    return null;
  }
}

export async function listPanelPosts(
  actor: PermissionUser | null | undefined,
): Promise<PostDto[]> {
  if (!actor) {
    throw new ForbiddenError("Você não tem permissão para listar notícias.");
  }

  if (can(actor, "read", { type: "post" })) {
    return postRepository.listForPanel();
  }

  if (actor.role === "coordinator" && actor.pastoralIds.length > 0) {
    return postRepository.listForPanel(actor.pastoralIds);
  }

  throw new ForbiddenError("Você não tem permissão para listar notícias.");
}

export async function getPanelPostById(
  actor: PermissionUser | null | undefined,
  postId: string,
): Promise<PostDto> {
  const existing = await postRepository.findById(postId);
  if (!existing) {
    throw new NotFoundError("Notícia não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "read", { type: "post", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para acessar esta notícia.",
    );
  }

  return existing;
}

export async function createPost(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<PostDto> {
  const parsed = createPostSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da notícia inválidos.",
    );
  }

  if (
    !actor ||
    !can(actor, "create", {
      type: "post",
      pastoralId: parsed.data.pastoralId,
    })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para criar notícias nesta pastoral.",
    );
  }

  const sanitizedBody = sanitizePostHtml(parsed.data.bodyHtml);
  if (!sanitizedBody) {
    throw new ValidationError(
      "O conteúdo da notícia não possui texto válido após sanitização.",
    );
  }

  const existingSlugs = new Set(await postRepository.listAllSlugs());
  const slug = resolveUniqueSlug(parsed.data.title, existingSlugs, "noticia");

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "post",
      getEntityId: (created) => created.id,
      getSummary: (created) =>
        `Rascunho de notícia criado: "${created.title}".`,
    },
    () =>
      postRepository.create({
        title: parsed.data.title,
        slug,
        summary: parsed.data.summary,
        bodyHtml: sanitizedBody,
        ...(parsed.data.coverPublicId !== undefined
          ? { coverPublicId: parsed.data.coverPublicId }
          : {}),
        ...(parsed.data.coverAlt !== undefined
          ? { coverAlt: parsed.data.coverAlt }
          : {}),
        category: parsed.data.category,
        ...(parsed.data.sacramentSlug !== undefined
          ? { sacramentSlug: parsed.data.sacramentSlug }
          : {}),
        ...(parsed.data.expiresAt !== undefined
          ? { expiresAt: parsed.data.expiresAt }
          : {}),
        ...(parsed.data.pastoralId !== undefined
          ? { pastoralId: parsed.data.pastoralId }
          : {}),
        authorId: actor.id,
        status: "draft",
        pinned: parsed.data.pinned,
      }),
  );
}

export async function updatePost(
  actor: PermissionUser | null | undefined,
  postId: string,
  rawInput: unknown,
): Promise<PostDto> {
  const existing = await postRepository.findById(postId);
  if (!existing) {
    throw new NotFoundError("Notícia não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "update", { type: "post", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para editar esta notícia.",
    );
  }

  const parsed = updatePostSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados de atualização inválidos.",
    );
  }

  const updatePayload: {
    title?: string;
    slug?: string;
    summary?: string;
    bodyHtml?: string;
    coverPublicId?: string | null;
    coverAlt?: string | null;
    category?: PostCategory;
    sacramentSlug?: SacramentSlug | null;
    expiresAt?: string | null;
    pinned?: boolean;
  } = {};
  if (parsed.data.title !== undefined) {
    updatePayload.title = parsed.data.title;
    // Slug só pode ser recalculado enquanto a notícia nunca foi publicada (docs/03)
    if (!existing.publishedAt) {
      const slugs = new Set(
        (await postRepository.listAllSlugs()).filter(
          (s) => s !== existing.slug,
        ),
      );
      updatePayload.slug = resolveUniqueSlug(
        parsed.data.title,
        slugs,
        "noticia",
      );
    }
  }
  if (parsed.data.summary !== undefined) {
    updatePayload.summary = parsed.data.summary;
  }
  if (parsed.data.bodyHtml !== undefined) {
    const clean = sanitizePostHtml(parsed.data.bodyHtml);
    if (!clean) {
      throw new ValidationError("O conteúdo da notícia não pode ficar vazio.");
    }
    updatePayload.bodyHtml = clean;
  }
  if (parsed.data.coverPublicId !== undefined) {
    updatePayload.coverPublicId = parsed.data.coverPublicId;
  }
  if (parsed.data.coverAlt !== undefined) {
    updatePayload.coverAlt = parsed.data.coverAlt;
  }
  if (parsed.data.category !== undefined) {
    updatePayload.category = parsed.data.category;
  }
  if (parsed.data.sacramentSlug !== undefined) {
    updatePayload.sacramentSlug = parsed.data.sacramentSlug;
  }
  if (parsed.data.expiresAt !== undefined) {
    updatePayload.expiresAt = parsed.data.expiresAt;
  }
  if (parsed.data.pinned !== undefined) {
    updatePayload.pinned = parsed.data.pinned;
  }

  if (existing.status === "published") {
    const nextCoverPublicId =
      updatePayload.coverPublicId === null
        ? undefined
        : (updatePayload.coverPublicId ?? existing.coverPublicId);
    const nextCoverAlt =
      updatePayload.coverAlt === null
        ? undefined
        : (updatePayload.coverAlt ?? existing.coverAlt);
    assertPublishableAccessibility({
      coverPublicId: nextCoverPublicId,
      coverAlt: nextCoverAlt,
      bodyHtml: updatePayload.bodyHtml ?? existing.bodyHtml,
    });
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "post",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) => `Notícia atualizada: "${updated.title}".`,
    },
    async () => {
      const updated = await postRepository.update(postId, updatePayload);
      if (!updated) {
        throw new NotFoundError("Notícia não encontrada.");
      }
      return updated;
    },
  );
}

export async function publishPost(
  actor: PermissionUser | null | undefined,
  postId: string,
  now: Date = new Date(),
): Promise<PostDto> {
  const existing = await postRepository.findById(postId);
  if (!existing) {
    throw new NotFoundError("Notícia não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "publish", { type: "post", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para publicar esta notícia.",
    );
  }

  assertPublishableAccessibility(existing);

  return withAudit(
    {
      actorId: actor.id,
      action: "publish",
      entityType: "post",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) => `Notícia publicada: "${updated.title}".`,
    },
    async () => {
      const updated = await postRepository.update(postId, {
        status: "published",
        publishedAt: existing.publishedAt ?? now,
      });
      if (!updated) {
        throw new NotFoundError("Notícia não encontrada.");
      }
      return updated;
    },
  );
}

export async function unpublishPost(
  actor: PermissionUser | null | undefined,
  postId: string,
): Promise<PostDto> {
  const existing = await postRepository.findById(postId);
  if (!existing) {
    throw new NotFoundError("Notícia não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "unpublish", { type: "post", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para despublicar esta notícia.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "unpublish",
      entityType: "post",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) => `Notícia despublicada: "${updated.title}".`,
    },
    async () => {
      const updated = await postRepository.update(postId, { status: "draft" });
      if (!updated) {
        throw new NotFoundError("Notícia não encontrada.");
      }
      return updated;
    },
  );
}

export async function archivePost(
  actor: PermissionUser | null | undefined,
  postId: string,
): Promise<PostDto> {
  const existing = await postRepository.findById(postId);
  if (!existing) {
    throw new NotFoundError("Notícia não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "archive", { type: "post", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para arquivar esta notícia.",
    );
  }

  if (existing.status === "published") {
    throw new ValidationError("Despublique a notícia antes de arquivá-la.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "archive",
      entityType: "post",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) => `Notícia arquivada: "${updated.title}".`,
    },
    async () => {
      const updated = await postRepository.update(postId, {
        status: "archived",
      });
      if (!updated) {
        throw new NotFoundError("Notícia não encontrada.");
      }
      return updated;
    },
  );
}

export async function restorePost(
  actor: PermissionUser | null | undefined,
  postId: string,
): Promise<PostDto> {
  const existing = await postRepository.findById(postId);
  if (!existing) {
    throw new NotFoundError("Notícia não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "archive", { type: "post", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para restaurar esta notícia.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "restore",
      entityType: "post",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) =>
        `Notícia restaurada como rascunho: "${updated.title}".`,
    },
    async () => {
      const updated = await postRepository.update(postId, {
        status: "draft",
      });
      if (!updated) {
        throw new NotFoundError("Notícia não encontrada.");
      }
      return updated;
    },
  );
}

export async function deletePost(
  actor: PermissionUser | null | undefined,
  postId: string,
): Promise<PostDto> {
  const existing = await postRepository.findById(postId);
  if (!existing) {
    throw new NotFoundError("Notícia não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "delete", { type: "post", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir notícias definitivamente.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "post",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Notícia excluída definitivamente: "${removed.title}".`,
      getSnapshot: (removed) => ({
        title: removed.title,
        slug: removed.slug,
        summary: removed.summary,
        bodyHtml: removed.bodyHtml,
        category: removed.category,
        status: removed.status,
        pinned: removed.pinned,
        ...(removed.coverPublicId
          ? { coverPublicId: removed.coverPublicId }
          : {}),
      }),
    },
    async () => {
      const deleted = await postRepository.deleteById(postId);
      if (!deleted) {
        throw new NotFoundError("Notícia não encontrada.");
      }
      return existing;
    },
  );
}
