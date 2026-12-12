import { validateAlbumUrl } from "@/domain/drive-url/validate-album-url";
import { can, type PermissionUser } from "@/domain/permissions/can";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import {
  albumRepository,
  type AlbumPage,
  type AlbumPublicFilter,
} from "@/server/repositories/album.repository";
import {
  createAlbumSchema,
  type AlbumDto,
} from "@/server/schemas/album.schema";

export async function listPublicAlbums(
  filter: AlbumPublicFilter = {},
): Promise<AlbumPage> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return {
      items: [],
      total: 0,
      page: 1,
      pageSize: 12,
      totalPages: 1,
      availableYears: [],
    };
  }
  try {
    if (!isDbConnected()) {
      await connectDb();
    }
    return await albumRepository.listPublished(filter);
  } catch {
    return {
      items: [],
      total: 0,
      page: 1,
      pageSize: 12,
      totalPages: 1,
      availableYears: [],
    };
  }
}

export async function listPanelAlbums(
  actor: PermissionUser | null | undefined,
): Promise<AlbumDto[]> {
  if (!actor) {
    throw new ForbiddenError("Você não tem permissão para listar álbuns.");
  }

  if (can(actor, "read", { type: "album" })) {
    return albumRepository.listForPanel();
  }

  if (actor.role === "coordinator" && actor.pastoralIds.length > 0) {
    return albumRepository.listForPanel(actor.pastoralIds);
  }

  throw new ForbiddenError("Você não tem permissão para listar álbuns.");
}

export async function createAlbum(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<AlbumDto> {
  const parsed = createAlbumSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do álbum inválidos.",
    );
  }

  if (
    !actor ||
    !can(actor, "create", {
      type: "album",
      pastoralId: parsed.data.pastoralId,
    })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para cadastrar álbuns nesta pastoral.",
    );
  }

  const checked = validateAlbumUrl(parsed.data.driveUrl);
  if (!checked.ok) {
    throw new ValidationError(checked.error);
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "album",
      getEntityId: (created) => created.id,
      getSummary: (created) =>
        `Álbum cadastrado (${created.provider}): "${created.title}" (${created.date}).`,
    },
    () =>
      albumRepository.create({
        ...parsed.data,
        driveUrl: checked.normalizedUrl,
        provider: checked.provider,
      }),
  );
}

export async function updateAlbum(
  actor: PermissionUser | null | undefined,
  albumId: string,
  rawInput: unknown,
): Promise<AlbumDto> {
  const existing = await albumRepository.findById(albumId);
  if (!existing) {
    throw new NotFoundError("Álbum não encontrado.");
  }

  if (
    !actor ||
    !can(actor, "update", { type: "album", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError("Você não tem permissão para editar este álbum.");
  }

  const parsed = createAlbumSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do álbum inválidos.",
    );
  }

  const checked = validateAlbumUrl(parsed.data.driveUrl);
  if (!checked.ok) {
    throw new ValidationError(checked.error);
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "album",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) =>
        `Álbum atualizado (${updated.provider}): "${updated.title}" (${updated.date}).`,
    },
    async () => {
      const updated = await albumRepository.update(albumId, {
        ...parsed.data,
        driveUrl: checked.normalizedUrl,
        provider: checked.provider,
      });
      if (!updated) throw new NotFoundError("Álbum não encontrado.");
      return updated;
    },
  );
}

export async function archiveAlbum(
  actor: PermissionUser | null | undefined,
  albumId: string,
): Promise<AlbumDto> {
  const existing = await albumRepository.findById(albumId);
  if (!existing) {
    throw new NotFoundError("Álbum não encontrado.");
  }

  if (
    !actor ||
    !can(actor, "archive", { type: "album", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para arquivar este álbum.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "archive",
      entityType: "album",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) => `Álbum arquivado: "${updated.title}".`,
    },
    async () => {
      const updated = await albumRepository.setStatus(albumId, "archived");
      if (!updated) {
        throw new NotFoundError("Álbum não encontrado.");
      }
      return updated;
    },
  );
}

export async function restoreAlbum(
  actor: PermissionUser | null | undefined,
  albumId: string,
): Promise<AlbumDto> {
  const existing = await albumRepository.findById(albumId);
  if (!existing) {
    throw new NotFoundError("Álbum não encontrado.");
  }

  if (
    !actor ||
    !can(actor, "archive", { type: "album", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para restaurar este álbum.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "restore",
      entityType: "album",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) => `Álbum restaurado: "${updated.title}".`,
    },
    async () => {
      const updated = await albumRepository.setStatus(albumId, "published");
      if (!updated) {
        throw new NotFoundError("Álbum não encontrado.");
      }
      return updated;
    },
  );
}

export async function deleteAlbum(
  actor: PermissionUser | null | undefined,
  albumId: string,
): Promise<AlbumDto> {
  const existing = await albumRepository.findById(albumId);
  if (!existing) {
    throw new NotFoundError("Álbum não encontrado.");
  }

  if (
    !actor ||
    !can(actor, "delete", { type: "album", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir álbuns definitivamente.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "album",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Álbum excluído definitivamente: "${removed.title}".`,
      getSnapshot: (removed) => ({
        title: removed.title,
        date: removed.date,
        driveUrl: removed.driveUrl,
        provider: removed.provider,
        photographers: removed.photographers,
        tags: removed.tags,
        status: removed.status,
      }),
    },
    async () => {
      const deleted = await albumRepository.deleteById(albumId);
      if (!deleted) {
        throw new NotFoundError("Álbum não encontrado.");
      }
      return existing;
    },
  );
}
