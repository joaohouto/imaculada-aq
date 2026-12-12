"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createBanner,
  deleteBanner,
  setBannerActive,
  updateBanner,
} from "@/server/services/banner-link-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

export async function createBannerAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createBanner(actor, {
      text: String(formData.get("text") ?? ""),
      href: String(formData.get("href") ?? ""),
      tone: String(formData.get("tone") ?? "info"),
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
      active: true,
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível publicar o aviso.",
    };
  }

  revalidatePath("/");
  revalidatePath("/painel/avisos");
  return { ok: "Aviso publicado com sucesso.", submittedAt: Date.now() };
}

export async function updateBannerAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  try {
    await updateBanner(actor, id, {
      text: String(formData.get("text") ?? ""),
      href: String(formData.get("href") ?? ""),
      tone: String(formData.get("tone") ?? "info"),
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
      active: String(formData.get("active") ?? "true") === "true",
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar o aviso.",
    };
  }

  revalidatePath("/");
  revalidatePath("/painel/avisos");
  return { ok: "Aviso atualizado com sucesso.", submittedAt: Date.now() };
}

export async function toggleBannerActiveAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";

  try {
    await setBannerActive(actor, id, active);
  } catch {
    return;
  }

  revalidatePath("/");
  revalidatePath("/painel/avisos");
}

export async function deleteBannerAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deleteBanner(actor, String(formData.get("id") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir a faixa de aviso.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/");
  revalidatePath("/painel/avisos");
  return {
    ok: "Faixa de aviso excluída definitivamente.",
    submittedAt: Date.now(),
  };
}
