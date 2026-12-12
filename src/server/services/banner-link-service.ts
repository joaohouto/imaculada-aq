import { can, type PermissionUser } from "@/domain/permissions/can";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import {
  bannerRepository,
  linkItemRepository,
} from "@/server/repositories/banner-link.repository";
import {
  createBannerSchema,
  createLinkItemSchema,
  type BannerDto,
  type LinkItemDto,
} from "@/server/schemas/banner-link.schema";

export async function listActiveBanners(
  todayCivil: string = toParishCivilDate(new Date()),
): Promise<BannerDto[]> {
  if (!isDbConnected() && !process.env.MONGODB_URI) return [];
  try {
    if (!isDbConnected()) await connectDb();
    return await bannerRepository.listActiveOnDate(todayCivil);
  } catch {
    return [];
  }
}

export async function listPanelBanners(
  actor: PermissionUser | null | undefined,
): Promise<BannerDto[]> {
  if (!can(actor, "read", { type: "banner" })) {
    throw new ForbiddenError("Você não tem permissão para gerenciar avisos.");
  }
  return bannerRepository.list(false);
}

export async function createBanner(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<BannerDto> {
  if (!actor || !can(actor, "create", { type: "banner" })) {
    throw new ForbiddenError("Você não tem permissão para criar avisos.");
  }

  const parsed = createBannerSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do aviso inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "banner",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Aviso (${saved.tone}) criado para ${saved.startDate} a ${saved.endDate}.`,
    },
    () => bannerRepository.create(parsed.data),
  );
}

export async function updateBanner(
  actor: PermissionUser | null | undefined,
  id: string,
  rawInput: unknown,
): Promise<BannerDto> {
  if (!actor || !can(actor, "update", { type: "banner" })) {
    throw new ForbiddenError("Você não tem permissão para editar avisos.");
  }

  const parsed = createBannerSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do aviso inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "banner",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Aviso (${saved.tone}) atualizado (${saved.startDate} a ${saved.endDate}).`,
    },
    async () => {
      const updated = await bannerRepository.update(id, parsed.data);
      if (!updated) throw new NotFoundError("Aviso não encontrado.");
      return updated;
    },
  );
}

export async function setBannerActive(
  actor: PermissionUser | null | undefined,
  id: string,
  active: boolean,
): Promise<BannerDto> {
  if (!actor || !can(actor, "archive", { type: "banner" })) {
    throw new ForbiddenError("Você não tem permissão para alterar avisos.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: active ? "restore" : "archive",
      entityType: "banner",
      getEntityId: (saved) => saved.id,
      getSummary: () => `Aviso ${active ? "reativado" : "arquivado"}.`,
    },
    async () => {
      const updated = await bannerRepository.setActive(id, active);
      if (!updated) throw new NotFoundError("Aviso não encontrado.");
      return updated;
    },
  );
}

export async function deleteBanner(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<BannerDto> {
  if (!actor || !can(actor, "delete", { type: "banner" })) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir faixas de aviso definitivamente.",
    );
  }

  const existing = await bannerRepository.findById(id);
  if (!existing) throw new NotFoundError("Aviso não encontrado.");

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "banner",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Faixa de aviso excluída definitivamente: "${removed.text}".`,
      getSnapshot: (removed) => ({
        text: removed.text,
        ...(removed.href ? { href: removed.href } : {}),
        tone: removed.tone,
        startDate: removed.startDate,
        endDate: removed.endDate,
        active: removed.active,
      }),
    },
    async () => {
      const deleted = await bannerRepository.deleteById(id);
      if (!deleted) throw new NotFoundError("Aviso não encontrado.");
      return existing;
    },
  );
}

export async function listPublicLinkItems(
  todayCivil: string = toParishCivilDate(new Date()),
): Promise<LinkItemDto[]> {
  if (!isDbConnected() && !process.env.MONGODB_URI) return [];
  try {
    if (!isDbConnected()) await connectDb();
    const activeItems = await linkItemRepository.list(true);
    return activeItems.filter((item) => {
      if (item.startDate && todayCivil < item.startDate) return false;
      if (item.endDate && todayCivil > item.endDate) return false;
      return true;
    });
  } catch {
    return [];
  }
}

export async function listPanelLinkItems(
  actor: PermissionUser | null | undefined,
): Promise<LinkItemDto[]> {
  if (!can(actor, "read", { type: "link_item" })) {
    throw new ForbiddenError(
      "Você não tem permissão para gerenciar o linktree.",
    );
  }
  return linkItemRepository.list(false);
}

export async function createLinkItem(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<LinkItemDto> {
  if (!actor || !can(actor, "create", { type: "link_item" })) {
    throw new ForbiddenError("Você não tem permissão para criar links.");
  }

  const parsed = createLinkItemSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do link inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "link_item",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Botão "${saved.label}" criado no linktree (ordem ${saved.order}).`,
    },
    () => linkItemRepository.create(parsed.data),
  );
}

export async function updateLinkItem(
  actor: PermissionUser | null | undefined,
  id: string,
  rawInput: unknown,
): Promise<LinkItemDto> {
  if (!actor || !can(actor, "update", { type: "link_item" })) {
    throw new ForbiddenError("Você não tem permissão para editar links.");
  }

  const parsed = createLinkItemSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do link inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "link_item",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Botão "${saved.label}" atualizado no linktree (ordem ${saved.order}).`,
    },
    async () => {
      const updated = await linkItemRepository.update(id, parsed.data);
      if (!updated) throw new NotFoundError("Link não encontrado.");
      return updated;
    },
  );
}

export async function updateLinkItemOrder(
  actor: PermissionUser | null | undefined,
  id: string,
  order: number,
): Promise<LinkItemDto> {
  if (!actor || !can(actor, "update", { type: "link_item" })) {
    throw new ForbiddenError("Você não tem permissão para reordenar links.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "link_item",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Ordem do link "${saved.label}" atualizada para ${saved.order}.`,
    },
    async () => {
      const updated = await linkItemRepository.updateOrder(id, order);
      if (!updated) throw new NotFoundError("Link não encontrado.");
      return updated;
    },
  );
}

export async function reorderLinkItems(
  actor: PermissionUser | null | undefined,
  orderedIds: readonly string[],
): Promise<void> {
  if (!actor || !can(actor, "update", { type: "link_item" })) {
    throw new ForbiddenError("Você não tem permissão para reordenar links.");
  }

  const cleanIds = orderedIds
    .map((id) => String(id).trim())
    .filter((id) => id.length > 0);

  if (cleanIds.length === 0) return;

  await withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "link_item",
      getEntityId: () => cleanIds[0] ?? "reorder",
      getSummary: () =>
        `Ordem dos botões do linktree reorganizada (${cleanIds.length} itens).`,
    },
    async () => {
      await linkItemRepository.reorder(cleanIds);
      return true;
    },
  );
}

export async function setLinkItemActive(
  actor: PermissionUser | null | undefined,
  id: string,
  active: boolean,
): Promise<LinkItemDto> {
  if (!actor || !can(actor, "archive", { type: "link_item" })) {
    throw new ForbiddenError("Você não tem permissão para alterar links.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: active ? "restore" : "archive",
      entityType: "link_item",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Link "${saved.label}" ${active ? "reativado" : "arquivado"}.`,
    },
    async () => {
      const updated = await linkItemRepository.setActive(id, active);
      if (!updated) throw new NotFoundError("Link não encontrado.");
      return updated;
    },
  );
}

export async function deleteLinkItem(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<LinkItemDto> {
  if (!actor || !can(actor, "delete", { type: "link_item" })) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir links definitivamente.",
    );
  }

  const existing = await linkItemRepository.findById(id);
  if (!existing) throw new NotFoundError("Link não encontrado.");

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "link_item",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Botão do linktree excluído definitivamente: "${removed.label}".`,
      getSnapshot: (removed) => ({
        label: removed.label,
        url: removed.url,
        ...(removed.icon ? { icon: removed.icon } : {}),
        ...(removed.imageUrl ? { imageUrl: removed.imageUrl } : {}),
        imageLayout: removed.imageLayout,
        order: removed.order,
        ...(removed.startDate ? { startDate: removed.startDate } : {}),
        ...(removed.endDate ? { endDate: removed.endDate } : {}),
        active: removed.active,
      }),
    },
    async () => {
      const deleted = await linkItemRepository.deleteById(id);
      if (!deleted) throw new NotFoundError("Link não encontrado.");
      return existing;
    },
  );
}
