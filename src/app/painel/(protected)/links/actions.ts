"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createLinkItem,
  setLinkItemActive,
  updateLinkItemOrder,
} from "@/server/services/banner-link-service";

export async function createLinkItemAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createLinkItem(actor, {
      label: String(formData.get("label") ?? ""),
      url: String(formData.get("url") ?? ""),
      order: Number(formData.get("order") ?? 0),
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
      active: true,
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível salvar o link.";
    redirect(`/painel/links?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
  redirect(
    `/painel/links?ok=${encodeURIComponent("Link adicionado ao linktree.")}`,
  );
}

export async function updateLinkOrderAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await updateLinkItemOrder(
      actor,
      String(formData.get("id") ?? ""),
      Number(formData.get("order") ?? 0),
    );
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível reordenar o link.";
    redirect(`/painel/links?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
  redirect(`/painel/links?ok=${encodeURIComponent("Ordem atualizada.")}`);
}

export async function toggleLinkItemAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();
  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";

  try {
    await setLinkItemActive(actor, id, active);
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível alterar o link.";
    redirect(`/painel/links?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/links");
  revalidatePath("/painel/links");
  redirect(
    `/painel/links?ok=${encodeURIComponent(active ? "Link reativado." : "Link arquivado.")}`,
  );
}
