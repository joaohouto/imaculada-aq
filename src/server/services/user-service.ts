import { can, type PermissionUser } from "@/domain/permissions/can";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { userRepository } from "@/server/repositories/user.repository";
import {
  createUserSchema,
  updateUserSchema,
  type CreateUserInput,
  type UpdateUserInput,
  type UserDto,
} from "@/server/schemas/user.schema";

function assertCanManageUsers(
  actor: PermissionUser | null | undefined,
  action: "read" | "create" | "update" | "archive" | "delete",
): asserts actor is PermissionUser {
  if (!can(actor, action, { type: "user" })) {
    throw new ForbiddenError(
      "Apenas administradores podem gerenciar usuários.",
    );
  }
}

async function assertNotLastActiveAdmin(existing: UserDto): Promise<void> {
  if (existing.role === "admin" && existing.status === "active") {
    const activeAdmins = await userRepository.countActiveAdmins();
    if (activeAdmins <= 1) {
      throw new ValidationError(
        "Não é possível desativar, rebaixar ou excluir o último administrador ativo.",
      );
    }
  }
}

export async function listUsers(
  actor: PermissionUser | null | undefined,
): Promise<UserDto[]> {
  assertCanManageUsers(actor, "read");
  return userRepository.list();
}

export async function inviteUser(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<UserDto> {
  assertCanManageUsers(actor, "create");

  const parsed = createUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError("Dados do convite inválidos.");
  }

  const payload: CreateUserInput = {
    ...parsed.data,
    status: "invited",
  };

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "user",
      getEntityId: (created) => created.id,
      getSummary: (created) =>
        `Usuário convidado (${created.role}): ${created.email}`,
    },
    () => userRepository.create(payload),
  );
}

export async function updateUserAccess(
  actor: PermissionUser | null | undefined,
  userId: string,
  rawInput: unknown,
): Promise<UserDto> {
  assertCanManageUsers(actor, "update");

  const parsed = updateUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError("Dados de atualização de usuário inválidos.");
  }

  const existing = await userRepository.findById(userId);
  if (!existing) {
    throw new NotFoundError("Usuário não encontrado.");
  }

  const updatePayload: UpdateUserInput = parsed.data;
  const isDemotingOrDisabling =
    updatePayload.status === "disabled" ||
    (updatePayload.role !== undefined && updatePayload.role !== "admin");

  if (isDemotingOrDisabling) {
    await assertNotLastActiveAdmin(existing);
  }

  if (actor.id === userId && isDemotingOrDisabling) {
    throw new ValidationError(
      "Você não pode desativar ou remover o papel de administrador da própria conta.",
    );
  }

  const normalizedPayload: UpdateUserInput = {
    ...updatePayload,
    ...(updatePayload.role !== undefined && updatePayload.role !== "coordinator"
      ? { pastoralIds: [] }
      : {}),
  };

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "user",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) =>
        `Usuário atualizado (${updated.role}, status ${updated.status}): ${updated.email}`,
    },
    async () => {
      const updated = await userRepository.update(userId, normalizedPayload);
      if (!updated) {
        throw new NotFoundError("Usuário não encontrado.");
      }
      return updated;
    },
  );
}

export async function deactivateUser(
  actor: PermissionUser | null | undefined,
  userId: string,
): Promise<UserDto> {
  assertCanManageUsers(actor, "archive");

  const existing = await userRepository.findById(userId);
  if (!existing) {
    throw new NotFoundError("Usuário não encontrado.");
  }

  await assertNotLastActiveAdmin(existing);

  if (actor.id === userId) {
    throw new ValidationError("Você não pode desativar a própria conta.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "archive",
      entityType: "user",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) => `Usuário desativado: ${updated.email}`,
    },
    async () => {
      const updated = await userRepository.update(userId, {
        status: "disabled",
      });
      if (!updated) {
        throw new NotFoundError("Usuário não encontrado.");
      }
      return updated;
    },
  );
}

export async function reactivateUser(
  actor: PermissionUser | null | undefined,
  userId: string,
): Promise<UserDto> {
  assertCanManageUsers(actor, "update");

  const existing = await userRepository.findById(userId);
  if (!existing) {
    throw new NotFoundError("Usuário não encontrado.");
  }

  const nextStatus = existing.googleSub ? "active" : "invited";

  return withAudit(
    {
      actorId: actor.id,
      action: "restore",
      entityType: "user",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) =>
        `Usuário reativado (status ${updated.status}): ${updated.email}`,
    },
    async () => {
      const updated = await userRepository.update(userId, {
        status: nextStatus,
      });
      if (!updated) {
        throw new NotFoundError("Usuário não encontrado.");
      }
      return updated;
    },
  );
}

export async function deleteUser(
  actor: PermissionUser | null | undefined,
  userId: string,
): Promise<UserDto> {
  assertCanManageUsers(actor, "delete");

  const existing = await userRepository.findById(userId);
  if (!existing) {
    throw new NotFoundError("Usuário não encontrado.");
  }

  await assertNotLastActiveAdmin(existing);

  if (actor.id === userId) {
    throw new ValidationError("Você não pode excluir a própria conta.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "user",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Usuário excluído definitivamente: ${removed.email}`,
      getSnapshot: (removed) => ({
        email: removed.email,
        name: removed.name,
        role: removed.role,
        status: removed.status,
        pastoralIds: removed.pastoralIds,
      }),
    },
    async () => {
      const deleted = await userRepository.deleteById(userId);
      if (!deleted) {
        throw new NotFoundError("Usuário não encontrado.");
      }
      return existing;
    },
  );
}
