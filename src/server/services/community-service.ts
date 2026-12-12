import { can, type PermissionUser } from "@/domain/permissions/can";
import { resolveUniqueSlug } from "@/domain/slug/slugify";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { communityRepository } from "@/server/repositories/community.repository";
import {
  createCommunitySchema,
  type CommunityDto,
} from "@/server/schemas/community.schema";

export async function listPublicCommunities(): Promise<CommunityDto[]> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return [];
  }
  try {
    if (!isDbConnected()) await connectDb();
    return await communityRepository.list(true);
  } catch {
    return [];
  }
}

export async function getPublicCommunityBySlug(
  slug: string,
): Promise<CommunityDto | null> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return null;
  }
  try {
    if (!isDbConnected()) await connectDb();
    const community = await communityRepository.findBySlug(slug);
    return community && community.active ? community : null;
  } catch {
    return null;
  }
}

export async function listPanelCommunities(
  actor: PermissionUser | null | undefined,
): Promise<CommunityDto[]> {
  if (!can(actor, "read", { type: "community" })) {
    throw new ForbiddenError(
      "Você não tem permissão para gerenciar comunidades.",
    );
  }
  return communityRepository.list(false);
}

export async function upsertCommunity(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<CommunityDto> {
  if (!actor || !can(actor, "create", { type: "community" })) {
    throw new ForbiddenError(
      "Você não tem permissão para cadastrar comunidades.",
    );
  }

  const inputObj =
    typeof rawInput === "object" && rawInput !== null
      ? (rawInput as Record<string, unknown>)
      : {};

  const existing = await communityRepository.list(false);
  const slug =
    typeof inputObj.slug === "string" && inputObj.slug.trim() !== ""
      ? inputObj.slug.trim().toLowerCase()
      : resolveUniqueSlug(
          String(inputObj.name ?? ""),
          new Set(existing.map((c) => c.slug)),
          "comunidade",
        );

  const parsed = createCommunitySchema.safeParse({ ...inputObj, slug });
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da comunidade inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "community",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Comunidade salva: ${saved.name}.`,
    },
    () => communityRepository.upsertBySlug(parsed.data),
  );
}

export async function updateCommunity(
  actor: PermissionUser | null | undefined,
  id: string,
  rawInput: unknown,
): Promise<CommunityDto> {
  if (!actor || !can(actor, "update", { type: "community" })) {
    throw new ForbiddenError("Você não tem permissão para editar comunidades.");
  }

  const existing = await communityRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Comunidade não encontrada.");
  }

  const inputObj =
    typeof rawInput === "object" && rawInput !== null
      ? (rawInput as Record<string, unknown>)
      : {};

  const parsed = createCommunitySchema.safeParse({
    ...inputObj,
    slug: existing.slug,
  });
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da comunidade inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "community",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Comunidade atualizada: ${saved.name}.`,
    },
    async () => {
      const updated = await communityRepository.updateById(id, parsed.data);
      if (!updated) throw new NotFoundError("Comunidade não encontrada.");
      return updated;
    },
  );
}

export async function archiveCommunity(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<CommunityDto> {
  if (!actor || !can(actor, "archive", { type: "community" })) {
    throw new ForbiddenError(
      "Você não tem permissão para arquivar comunidades.",
    );
  }

  const existing = await communityRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Comunidade não encontrada.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "archive",
      entityType: "community",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Comunidade arquivada: ${saved.name}.`,
    },
    async () => {
      const updated = await communityRepository.updateById(id, {
        active: false,
      });
      if (!updated) throw new NotFoundError("Comunidade não encontrada.");
      return updated;
    },
  );
}

export async function restoreCommunity(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<CommunityDto> {
  if (!actor || !can(actor, "archive", { type: "community" })) {
    throw new ForbiddenError(
      "Você não tem permissão para restaurar comunidades.",
    );
  }

  const existing = await communityRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Comunidade não encontrada.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "restore",
      entityType: "community",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Comunidade restaurada: ${saved.name}.`,
    },
    async () => {
      const updated = await communityRepository.updateById(id, {
        active: true,
      });
      if (!updated) throw new NotFoundError("Comunidade não encontrada.");
      return updated;
    },
  );
}

export async function deleteCommunity(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<CommunityDto> {
  if (!actor || !can(actor, "delete", { type: "community" })) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir comunidades definitivamente.",
    );
  }

  const existing = await communityRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Comunidade não encontrada.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "community",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Comunidade excluída definitivamente: ${removed.name}.`,
      getSnapshot: (removed) => ({
        name: removed.name,
        slug: removed.slug,
        address: removed.address,
        ...(removed.geo ? { geo: removed.geo } : {}),
        ...(removed.phone ? { phone: removed.phone } : {}),
        ...(removed.notes ? { notes: removed.notes } : {}),
        ...(removed.photoUrl ? { photoUrl: removed.photoUrl } : {}),
        active: removed.active,
      }),
    },
    async () => {
      const deleted = await communityRepository.deleteById(id);
      if (!deleted) throw new NotFoundError("Comunidade não encontrada.");
      return existing;
    },
  );
}
