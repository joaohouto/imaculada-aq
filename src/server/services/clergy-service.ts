import { can, type PermissionUser } from "@/domain/permissions/can";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { clergyRepository } from "@/server/repositories/clergy.repository";
import { sanitizePostHtml } from "@/server/sanitization/sanitize-html";
import {
  createClergyAssignmentSchema,
  createClergySchema,
  type ClergyAssignmentDto,
  type ClergyDto,
} from "@/server/schemas/clergy.schema";

function normalizeRichBio(rawBio: string | undefined): string | undefined {
  if (!rawBio) return undefined;
  const sanitized = sanitizePostHtml(rawBio);
  const plainText = sanitized
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim();
  return plainText.length > 0 ? sanitized : undefined;
}

export interface EnrichedClergyAssignment {
  readonly assignment: ClergyAssignmentDto;
  readonly clergy: ClergyDto;
}

export interface PublicClergyDirectory {
  readonly currentParishPriests: readonly EnrichedClergyAssignment[];
  readonly currentTeam: readonly EnrichedClergyAssignment[];
  readonly history: readonly EnrichedClergyAssignment[];
}

export async function getPublicClergyDirectory(): Promise<PublicClergyDirectory> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return { currentParishPriests: [], currentTeam: [], history: [] };
  }

  try {
    if (!isDbConnected()) await connectDb();
    const [clergyList, assignments] = await Promise.all([
      clergyRepository.listClergy(),
      clergyRepository.listAssignments(),
    ]);

    const byId = new Map(clergyList.map((c) => [c.id, c] as const));
    const enriched: EnrichedClergyAssignment[] = assignments
      .map((assignment) => {
        const clergy = byId.get(assignment.clergyId);
        return clergy ? { assignment, clergy } : null;
      })
      .filter((item): item is EnrichedClergyAssignment => item !== null)
      .sort((a, b) =>
        b.assignment.startDate.localeCompare(a.assignment.startDate),
      );

    const currentParishPriests = enriched.filter(
      (item) =>
        item.assignment.role === "parish_priest" && !item.assignment.endDate,
    );
    const currentTeam = enriched.filter(
      (item) =>
        item.assignment.role !== "parish_priest" && !item.assignment.endDate,
    );
    const history = enriched.filter((item) => Boolean(item.assignment.endDate));

    return { currentParishPriests, currentTeam, history };
  } catch {
    return { currentParishPriests: [], currentTeam: [], history: [] };
  }
}

export async function listPanelClergy(
  actor: PermissionUser | null | undefined,
): Promise<{
  readonly clergy: readonly ClergyDto[];
  readonly assignments: readonly ClergyAssignmentDto[];
}> {
  if (!can(actor, "read", { type: "clergy" })) {
    throw new ForbiddenError("Você não tem permissão para gerenciar o clero.");
  }

  const [clergy, assignments] = await Promise.all([
    clergyRepository.listClergy(),
    clergyRepository.listAssignments(),
  ]);
  return { clergy, assignments };
}

export async function createClergyMember(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<ClergyDto> {
  if (!actor || !can(actor, "create", { type: "clergy" })) {
    throw new ForbiddenError(
      "Você não tem permissão para cadastrar membros do clero.",
    );
  }

  const parsed = createClergySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do clero inválidos.",
    );
  }

  const sanitizedBio = normalizeRichBio(parsed.data.bio);
  const inputToSave = {
    name: parsed.data.name,
    ...(parsed.data.congregation !== undefined
      ? { congregation: parsed.data.congregation }
      : {}),
    ...(parsed.data.photoPublicId !== undefined
      ? { photoPublicId: parsed.data.photoPublicId }
      : {}),
    ...(sanitizedBio !== undefined ? { bio: sanitizedBio } : {}),
  };

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "clergy",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Membro do clero cadastrado: ${saved.name}.`,
    },
    () => clergyRepository.createClergy(inputToSave),
  );
}

export async function updateClergyMember(
  actor: PermissionUser | null | undefined,
  id: string,
  rawInput: unknown,
): Promise<ClergyDto> {
  if (!actor || !can(actor, "update", { type: "clergy" })) {
    throw new ForbiddenError(
      "Você não tem permissão para editar membros do clero.",
    );
  }

  const parsed = createClergySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do clero inválidos.",
    );
  }

  const sanitizedBio = normalizeRichBio(parsed.data.bio);
  const inputToSave = {
    name: parsed.data.name,
    ...(parsed.data.congregation !== undefined
      ? { congregation: parsed.data.congregation }
      : {}),
    ...(parsed.data.photoPublicId !== undefined
      ? { photoPublicId: parsed.data.photoPublicId }
      : {}),
    ...(sanitizedBio !== undefined ? { bio: sanitizedBio } : {}),
  };

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "clergy",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) => `Membro do clero atualizado: ${saved.name}.`,
    },
    async () => {
      const updated = await clergyRepository.updateClergy(id, inputToSave);
      if (!updated) throw new NotFoundError("Membro do clero não encontrado.");
      return updated;
    },
  );
}

export async function createClergyAssignment(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<ClergyAssignmentDto> {
  if (!actor || !can(actor, "create", { type: "clergy" })) {
    throw new ForbiddenError(
      "Você não tem permissão para registrar atribuições do clero.",
    );
  }

  const parsed = createClergyAssignmentSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da atribuição inválidos.",
    );
  }

  const clergy = await clergyRepository.findClergyById(parsed.data.clergyId);
  if (!clergy) {
    throw new NotFoundError("Membro do clero não encontrado.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "clergy_assignment",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Atribuição (${saved.role}) registrada para ${clergy.name} a partir de ${saved.startDate}.`,
    },
    () => clergyRepository.createAssignment(parsed.data),
  );
}

export async function deleteClergyMember(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<ClergyDto> {
  if (!actor || !can(actor, "delete", { type: "clergy" })) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir membros do clero definitivamente.",
    );
  }

  const existing = await clergyRepository.findClergyById(id);
  if (!existing) throw new NotFoundError("Membro do clero não encontrado.");

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "clergy",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Membro do clero excluído definitivamente: ${removed.name}.`,
      getSnapshot: (removed) => ({
        name: removed.name,
        ...(removed.congregation ? { congregation: removed.congregation } : {}),
        ...(removed.bio ? { bio: removed.bio } : {}),
        ...(removed.photoPublicId
          ? { photoPublicId: removed.photoPublicId }
          : {}),
      }),
    },
    async () => {
      const deleted = await clergyRepository.deleteClergyById(id);
      if (!deleted) throw new NotFoundError("Membro do clero não encontrado.");
      return existing;
    },
  );
}

export async function deleteClergyAssignment(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<ClergyAssignmentDto> {
  if (!actor || !can(actor, "delete", { type: "clergy" })) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir atribuições do clero definitivamente.",
    );
  }

  const existing = await clergyRepository.findAssignmentById(id);
  if (!existing) throw new NotFoundError("Atribuição não encontrada.");

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "clergy_assignment",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Atribuição (${removed.role}) excluída definitivamente.`,
      getSnapshot: (removed) => ({
        clergyId: removed.clergyId,
        role: removed.role,
        startDate: removed.startDate,
        ...(removed.endDate ? { endDate: removed.endDate } : {}),
      }),
    },
    async () => {
      const deleted = await clergyRepository.deleteAssignmentById(id);
      if (!deleted) throw new NotFoundError("Atribuição não encontrada.");
      return existing;
    },
  );
}
