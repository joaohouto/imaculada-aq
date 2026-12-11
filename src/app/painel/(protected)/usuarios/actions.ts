"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  deactivateUser,
  inviteUser,
  reactivateUser,
  updateUserAccess,
} from "@/server/services/user-service";

function parsePastoralIds(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string") {
    return [];
  }
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function redirectWithFeedback(params: { ok?: string; erro?: string }): never {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.erro) query.set("erro", params.erro);
  redirect(`/painel/usuarios?${query.toString()}`);
}

export async function inviteUserAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await inviteUser(actor, {
      email: String(formData.get("email") ?? ""),
      name: String(formData.get("name") ?? ""),
      role: String(formData.get("role") ?? ""),
      pastoralIds: parsePastoralIds(formData.get("pastoralIds")),
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível convidar o usuário.";
    redirectWithFeedback({ erro: message });
  }

  revalidatePath("/painel/usuarios");
  redirectWithFeedback({ ok: "Usuário convidado com sucesso." });
}

export async function updateUserAccessAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const userId = String(formData.get("userId") ?? "");

  try {
    await updateUserAccess(actor, userId, {
      role: String(formData.get("role") ?? ""),
      pastoralIds: parsePastoralIds(formData.get("pastoralIds")),
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível atualizar o usuário.";
    redirectWithFeedback({ erro: message });
  }

  revalidatePath("/painel/usuarios");
  redirectWithFeedback({ ok: "Permissões do usuário atualizadas." });
}

export async function deactivateUserAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const userId = String(formData.get("userId") ?? "");

  try {
    await deactivateUser(actor, userId);
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível desativar o usuário.";
    redirectWithFeedback({ erro: message });
  }

  revalidatePath("/painel/usuarios");
  redirectWithFeedback({ ok: "Usuário desativado imediatamente." });
}

export async function reactivateUserAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const userId = String(formData.get("userId") ?? "");

  try {
    await reactivateUser(actor, userId);
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível reativar o usuário.";
    redirectWithFeedback({ erro: message });
  }

  revalidatePath("/painel/usuarios");
  redirectWithFeedback({ ok: "Usuário reativado com sucesso." });
}
