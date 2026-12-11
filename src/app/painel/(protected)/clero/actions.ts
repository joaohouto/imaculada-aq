"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createClergyAssignment,
  createClergyMember,
} from "@/server/services/clergy-service";

export async function createClergyMemberAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createClergyMember(actor, {
      name: String(formData.get("name") ?? ""),
      congregation: String(formData.get("congregation") ?? ""),
      bio: String(formData.get("bio") ?? ""),
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível cadastrar o membro do clero.";
    redirect(`/painel/clero?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/a-paroquia/paroco");
  revalidatePath("/painel/clero");
  redirect(
    `/painel/clero?ok=${encodeURIComponent("Membro do clero cadastrado.")}`,
  );
}

export async function createClergyAssignmentAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createClergyAssignment(actor, {
      clergyId: String(formData.get("clergyId") ?? ""),
      role: String(formData.get("role") ?? "parish_priest"),
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível registrar a atribuição.";
    redirect(`/painel/clero?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/a-paroquia/paroco");
  revalidatePath("/painel/clero");
  redirect(
    `/painel/clero?ok=${encodeURIComponent("Atribuição registrada com sucesso.")}`,
  );
}
