"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  cancelLivestream,
  undoCancelLivestream,
} from "@/server/services/livestream-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

function revalidateLivestreamPages(): void {
  revalidatePath("/");
  revalidatePath("/transmissao");
  revalidatePath("/painel/transmissao");
}

export async function cancelLivestreamAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await cancelLivestream(actor, {
      slotId: String(formData.get("slotId") ?? ""),
      date: String(formData.get("date") ?? ""),
      note: String(formData.get("note") ?? ""),
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível marcar o cancelamento da transmissão.",
      submittedAt: Date.now(),
    };
  }

  revalidateLivestreamPages();
  return {
    ok: "Cancelamento da transmissão registrado.",
    submittedAt: Date.now(),
  };
}

export async function undoCancelLivestreamAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await undoCancelLivestream(actor, {
      slotId: String(formData.get("slotId") ?? ""),
      date: String(formData.get("date") ?? ""),
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível desfazer o cancelamento.",
      submittedAt: Date.now(),
    };
  }

  revalidateLivestreamPages();
  return {
    ok: "Cancelamento desfeito. Transmissão restaurada.",
    submittedAt: Date.now(),
  };
}
