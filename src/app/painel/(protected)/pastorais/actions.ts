"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  archivePastoral,
  createPastoral,
  deletePastoral,
  restorePastoral,
  updatePastoral,
} from "@/server/services/pastoral-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

export async function createPastoralAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createPastoral(actor, {
      name: String(formData.get("name") ?? ""),
      kind: String(formData.get("kind") ?? "pastoral"),
      description: String(formData.get("description") ?? ""),
      photoUrl: String(formData.get("photoUrl") ?? ""),
      publicContact: String(formData.get("publicContact") ?? ""),
      contactConsent: formData.get("contactConsent") === "on",
      active: true,
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível cadastrar a pastoral.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/pastorais");
  revalidatePath("/painel/pastorais");
  return { ok: "Pastoral cadastrada com sucesso.", submittedAt: Date.now() };
}

export async function updatePastoralAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const id = String(formData.get("pastoralId") ?? "");

  try {
    await updatePastoral(actor, id, {
      name: String(formData.get("name") ?? ""),
      kind: String(formData.get("kind") ?? "pastoral"),
      description: String(formData.get("description") ?? ""),
      photoUrl: String(formData.get("photoUrl") ?? ""),
      publicContact: String(formData.get("publicContact") ?? ""),
      contactConsent: formData.get("contactConsent") === "on",
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar a pastoral.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/pastorais");
  revalidatePath("/painel/pastorais");
  return { ok: "Pastoral atualizada com sucesso.", submittedAt: Date.now() };
}

export async function archivePastoralAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await archivePastoral(actor, String(formData.get("pastoralId") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível arquivar a pastoral.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/pastorais");
  revalidatePath("/painel/pastorais");
  return { ok: "Pastoral arquivada.", submittedAt: Date.now() };
}

export async function restorePastoralAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await restorePastoral(actor, String(formData.get("pastoralId") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível restaurar a pastoral.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/pastorais");
  revalidatePath("/painel/pastorais");
  return { ok: "Pastoral restaurada.", submittedAt: Date.now() };
}

export async function deletePastoralAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deletePastoral(actor, String(formData.get("pastoralId") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir a pastoral.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/pastorais");
  revalidatePath("/painel/pastorais");
  return { ok: "Pastoral excluída definitivamente.", submittedAt: Date.now() };
}
