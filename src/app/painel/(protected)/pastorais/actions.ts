"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createPastoral,
  updatePastoral,
} from "@/server/services/pastoral-service";

export async function createPastoralAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createPastoral(actor, {
      name: String(formData.get("name") ?? ""),
      kind: String(formData.get("kind") ?? "pastoral"),
      description: String(formData.get("description") ?? ""),
      publicContact: String(formData.get("publicContact") ?? ""),
      contactConsent: formData.get("contactConsent") === "on",
      active: true,
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível cadastrar a pastoral.";
    redirect(`/painel/pastorais?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/pastorais");
  revalidatePath("/painel/pastorais");
  redirect(
    `/painel/pastorais?ok=${encodeURIComponent("Pastoral cadastrada com sucesso.")}`,
  );
}

export async function updatePastoralAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();
  const id = String(formData.get("pastoralId") ?? "");

  try {
    await updatePastoral(actor, id, {
      description: String(formData.get("description") ?? ""),
      publicContact: String(formData.get("publicContact") ?? ""),
      contactConsent: formData.get("contactConsent") === "on",
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível atualizar a pastoral.";
    redirect(`/painel/pastorais?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/pastorais");
  revalidatePath("/painel/pastorais");
  redirect(
    `/painel/pastorais?ok=${encodeURIComponent("Pastoral atualizada com sucesso.")}`,
  );
}
