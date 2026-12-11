"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import { deleteMediaAsset } from "@/server/services/media-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

export async function deleteMediaAssetAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  try {
    await deleteMediaAsset(actor, id);
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir o arquivo.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/painel/midia");
  return { ok: "Arquivo excluído com sucesso.", submittedAt: Date.now() };
}
