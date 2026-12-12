"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  deactivateUser,
  deleteUser,
  inviteUser,
  reactivateUser,
  updateUserAccess,
} from "@/server/services/user-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

function parsePastoralIds(formData: FormData): string[] {
  const allValues = formData.getAll("pastoralIds");
  const ids: string[] = [];
  for (const raw of allValues) {
    if (typeof raw !== "string") continue;
    for (const part of raw.split(",")) {
      const trimmed = part.trim();
      if (trimmed.length > 0 && !ids.includes(trimmed)) {
        ids.push(trimmed);
      }
    }
  }
  return ids;
}

export async function inviteUserAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await inviteUser(actor, {
      email: String(formData.get("email") ?? ""),
      name: String(formData.get("name") ?? ""),
      role: String(formData.get("role") ?? ""),
      pastoralIds: parsePastoralIds(formData),
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível convidar o usuário.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/painel/usuarios");
  return { ok: "Usuário convidado com sucesso.", submittedAt: Date.now() };
}

export async function updateUserAccessAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const userId = String(formData.get("userId") ?? "");

  try {
    await updateUserAccess(actor, userId, {
      role: String(formData.get("role") ?? ""),
      pastoralIds: parsePastoralIds(formData),
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar o usuário.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/painel/usuarios");
  return { ok: "Permissões do usuário atualizadas.", submittedAt: Date.now() };
}

export async function deactivateUserAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const userId = String(formData.get("userId") ?? "");

  try {
    await deactivateUser(actor, userId);
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível desativar o usuário.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/painel/usuarios");
  return { ok: "Usuário desativado imediatamente.", submittedAt: Date.now() };
}

export async function reactivateUserAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const userId = String(formData.get("userId") ?? "");

  try {
    await reactivateUser(actor, userId);
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível reativar o usuário.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/painel/usuarios");
  return { ok: "Usuário reativado com sucesso.", submittedAt: Date.now() };
}

export async function deleteUserAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const userId = String(formData.get("userId") ?? "");

  try {
    await deleteUser(actor, userId);
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir o usuário.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/painel/usuarios");
  return {
    ok: "Usuário excluído definitivamente.",
    submittedAt: Date.now(),
  };
}
