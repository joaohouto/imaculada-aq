"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createLinkItem,
  deleteLinkItem,
  reorderLinkItems,
  setLinkItemActive,
  updateLinkItem,
  updateLinkItemOrder,
} from "@/server/services/banner-link-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

export async function createLinkItemAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createLinkItem(actor, {
      label: String(formData.get("label") ?? ""),
      url: String(formData.get("url") ?? ""),
      icon: String(formData.get("icon") ?? ""),
      imageUrl: String(formData.get("imageUrl") ?? ""),
      imageLayout: String(formData.get("imageLayout") ?? "icon"),
      order: Number(formData.get("order") ?? 0),
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
      active: true,
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível criar o botão.",
    };
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
  return { ok: "Botão adicionado ao linktree.", submittedAt: Date.now() };
}

export async function updateLinkItemAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  try {
    await updateLinkItem(actor, id, {
      label: String(formData.get("label") ?? ""),
      url: String(formData.get("url") ?? ""),
      icon: String(formData.get("icon") ?? ""),
      imageUrl: String(formData.get("imageUrl") ?? ""),
      imageLayout: String(formData.get("imageLayout") ?? "icon"),
      order: Number(formData.get("order") ?? 0),
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
      active: String(formData.get("active") ?? "true") === "true",
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar o botão.",
    };
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
  return { ok: "Botão atualizado com sucesso.", submittedAt: Date.now() };
}

export async function updateLinkItemOrderAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await updateLinkItemOrder(
      actor,
      String(formData.get("id") ?? ""),
      Number(formData.get("order") ?? 0),
    );
  } catch {
    return;
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
}

export async function reorderLinkItemsAction(
  orderedIds: string[],
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await reorderLinkItems(actor, orderedIds);
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível salvar a nova ordem.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
  return {};
}

export async function toggleLinkItemActiveAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";

  try {
    await setLinkItemActive(actor, id, active);
  } catch {
    return;
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
}

export async function deleteLinkItemAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deleteLinkItem(actor, String(formData.get("id") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir o link.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
  return {
    ok: "Link excluído definitivamente.",
    submittedAt: Date.now(),
  };
}
