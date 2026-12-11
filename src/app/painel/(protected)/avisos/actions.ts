"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createBanner,
  setBannerActive,
} from "@/server/services/banner-link-service";

export async function createBannerAction(formData: FormData): Promise<void> {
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
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível publicar o aviso.";
    redirect(`/painel/avisos?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/");
  revalidatePath("/painel/avisos");
  redirect(
    `/painel/avisos?ok=${encodeURIComponent("Aviso publicado com sucesso.")}`,
  );
}

export async function toggleBannerAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();
  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";

  try {
    await setBannerActive(actor, id, active);
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível alterar o aviso.";
    redirect(`/painel/avisos?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/");
  revalidatePath("/painel/avisos");
  redirect(
    `/painel/avisos?ok=${encodeURIComponent(active ? "Aviso reativado." : "Aviso arquivado.")}`,
  );
}
