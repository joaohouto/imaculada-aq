"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createClergyAssignment,
  createClergyMember,
  deleteClergyAssignment,
  deleteClergyMember,
  updateClergyMember,
} from "@/server/services/clergy-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

export async function createClergyMemberAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createClergyMember(actor, {
      name: String(formData.get("name") ?? ""),
      congregation: String(formData.get("congregation") ?? ""),
      photoPublicId: String(formData.get("photoPublicId") ?? ""),
      bio: String(formData.get("bio") ?? ""),
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível cadastrar o membro do clero.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/a-paroquia/paroco");
  revalidatePath("/painel/clero");
  return {
    ok: "Membro do clero cadastrado com sucesso.",
    submittedAt: Date.now(),
  };
}

export async function updateClergyMemberAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const id = String(formData.get("clergyId") ?? "");

  try {
    await updateClergyMember(actor, id, {
      name: String(formData.get("name") ?? ""),
      congregation: String(formData.get("congregation") ?? ""),
      photoPublicId: String(formData.get("photoPublicId") ?? ""),
      bio: String(formData.get("bio") ?? ""),
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar o membro do clero.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/a-paroquia/paroco");
  revalidatePath("/painel/clero");
  return {
    ok: "Membro do clero atualizado com sucesso.",
    submittedAt: Date.now(),
  };
}

export async function createClergyAssignmentAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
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
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível registrar a atribuição.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/a-paroquia/paroco");
  revalidatePath("/painel/clero");
  return {
    ok: "Atribuição registrada com sucesso.",
    submittedAt: Date.now(),
  };
}

export async function deleteClergyMemberAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deleteClergyMember(actor, String(formData.get("clergyId") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir o membro do clero.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/a-paroquia/paroco");
  revalidatePath("/painel/clero");
  return {
    ok: "Membro do clero excluído definitivamente.",
    submittedAt: Date.now(),
  };
}

export async function deleteClergyAssignmentAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deleteClergyAssignment(
      actor,
      String(formData.get("assignmentId") ?? ""),
    );
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir a atribuição.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/a-paroquia/paroco");
  revalidatePath("/painel/clero");
  return {
    ok: "Atribuição excluída definitivamente.",
    submittedAt: Date.now(),
  };
}
