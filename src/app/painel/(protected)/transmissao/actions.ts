"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  cancelLivestream,
  undoCancelLivestream,
} from "@/server/services/livestream-service";

function revalidateLivestreamPages(): void {
  revalidatePath("/");
  revalidatePath("/transmissao");
  revalidatePath("/painel/transmissao");
}

function redirectWithFeedback(params: { ok?: string; erro?: string }): never {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.erro) query.set("erro", params.erro);
  redirect(`/painel/transmissao?${query.toString()}`);
}

export async function cancelLivestreamAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await cancelLivestream(actor, {
      slotId: String(formData.get("slotId") ?? ""),
      date: String(formData.get("date") ?? ""),
      note: String(formData.get("note") ?? ""),
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível marcar o cancelamento da transmissão.";
    redirectWithFeedback({ erro: message });
  }

  revalidateLivestreamPages();
  redirectWithFeedback({ ok: "Cancelamento da transmissão registrado." });
}

export async function undoCancelLivestreamAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await undoCancelLivestream(actor, {
      slotId: String(formData.get("slotId") ?? ""),
      date: String(formData.get("date") ?? ""),
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível desfazer o cancelamento.";
    redirectWithFeedback({ erro: message });
  }

  revalidateLivestreamPages();
  redirectWithFeedback({
    ok: "Cancelamento desfeito. Transmissão restaurada.",
  });
}
