import { can, type PermissionUser } from "@/domain/permissions/can";
import { resolveUniqueSlug } from "@/domain/slug/slugify";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { pastoralRepository } from "@/server/repositories/pastoral.repository";
import {
  createPastoralSchema,
  toPublicPastoralDto,
  updatePastoralSchema,
  type PastoralDto,
} from "@/server/schemas/pastoral.schema";

export async function listPublicPastorals(): Promise<PastoralDto[]> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return [];
  }
  try {
    if (!isDbConnected()) await connectDb();
    const list = await pastoralRepository.list(true);
    return list.map(toPublicPastoralDto);
  } catch {
    return [];
  }
}

export async function getPublicPastoralBySlug(
  slug: string,
): Promise<PastoralDto | null> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return null;
  }
  try {
    if (!isDbConnected()) await connectDb();
    const item = await pastoralRepository.findBySlug(slug);
    return item ? toPublicPastoralDto(item) : null;
  } catch {
    return null;
  }
}

export async function listPanelPastorals(
  actor: PermissionUser | null | undefined,
): Promise<PastoralDto[]> {
  if (!actor) {
    throw new ForbiddenError("Você não tem permissão para listar pastorais.");
  }

  if (can(actor, "read", { type: "pastoral" })) {
    return pastoralRepository.list(false);
  }

  if (actor.role === "coordinator" && actor.pastoralIds.length > 0) {
    const all = await pastoralRepository.list(false);
    return all.filter((p) => actor.pastoralIds.includes(p.id));
  }

  throw new ForbiddenError("Você não tem permissão para listar pastorais.");
}

export async function createPastoral(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<PastoralDto> {
  if (!actor || !can(actor, "create", { type: "pastoral" })) {
    throw new ForbiddenError(
      "Você não tem permissão para cadastrar pastorais.",
    );
  }

  const parsed = createPastoralSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da pastoral inválidos.",
    );
  }

  const existing = await pastoralRepository.list(false);
  const slug = resolveUniqueSlug(
    parsed.data.name,
    new Set(existing.map((p) => p.slug)),
    "pastoral",
  );

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "pastoral",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Pastoral cadastrada: ${saved.name}.`,
    },
    () => pastoralRepository.create({ ...parsed.data, slug }),
  );
}

export async function updatePastoral(
  actor: PermissionUser | null | undefined,
  pastoralId: string,
  rawInput: unknown,
): Promise<PastoralDto> {
  const existing = await pastoralRepository.findById(pastoralId);
  if (!existing) {
    throw new NotFoundError("Pastoral não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "update", { type: "pastoral", pastoralId: existing.id })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para editar esta pastoral.",
    );
  }

  const parsed = updatePastoralSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados de atualização inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "pastoral",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Pastoral atualizada: ${saved.name}.`,
    },
    async () => {
      const updated = await pastoralRepository.update(pastoralId, parsed.data);
      if (!updated) throw new NotFoundError("Pastoral não encontrada.");
      return updated;
    },
  );
}

export async function archivePastoral(
  actor: PermissionUser | null | undefined,
  pastoralId: string,
): Promise<PastoralDto> {
  const existing = await pastoralRepository.findById(pastoralId);
  if (!existing) {
    throw new NotFoundError("Pastoral não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "archive", { type: "pastoral", pastoralId: existing.id })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para arquivar esta pastoral.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "archive",
      entityType: "pastoral",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Pastoral arquivada: ${saved.name}.`,
    },
    async () => {
      const updated = await pastoralRepository.update(pastoralId, {
        active: false,
      });
      if (!updated) throw new NotFoundError("Pastoral não encontrada.");
      return updated;
    },
  );
}

export async function restorePastoral(
  actor: PermissionUser | null | undefined,
  pastoralId: string,
): Promise<PastoralDto> {
  const existing = await pastoralRepository.findById(pastoralId);
  if (!existing) {
    throw new NotFoundError("Pastoral não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "archive", { type: "pastoral", pastoralId: existing.id })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para restaurar esta pastoral.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "restore",
      entityType: "pastoral",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Pastoral restaurada: ${saved.name}.`,
    },
    async () => {
      const updated = await pastoralRepository.update(pastoralId, {
        active: true,
      });
      if (!updated) throw new NotFoundError("Pastoral não encontrada.");
      return updated;
    },
  );
}

export async function deletePastoral(
  actor: PermissionUser | null | undefined,
  pastoralId: string,
): Promise<PastoralDto> {
  const existing = await pastoralRepository.findById(pastoralId);
  if (!existing) {
    throw new NotFoundError("Pastoral não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "delete", { type: "pastoral", pastoralId: existing.id })
  ) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir pastorais definitivamente.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "pastoral",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Pastoral excluída definitivamente: ${removed.name}.`,
      getSnapshot: (removed) => ({
        name: removed.name,
        slug: removed.slug,
        kind: removed.kind,
        description: removed.description,
        ...(removed.photoUrl ? { photoUrl: removed.photoUrl } : {}),
        ...(removed.publicContact
          ? { publicContact: removed.publicContact }
          : {}),
        contactConsent: removed.contactConsent,
        active: removed.active,
      }),
    },
    async () => {
      const deleted = await pastoralRepository.deleteById(pastoralId);
      if (!deleted) throw new NotFoundError("Pastoral não encontrada.");
      return existing;
    },
  );
}
