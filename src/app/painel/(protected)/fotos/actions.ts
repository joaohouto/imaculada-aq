"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  archiveAlbum,
  createAlbum,
  deleteAlbum,
  restoreAlbum,
  updateAlbum,
} from "@/server/services/album-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

function splitCsv(raw: FormDataEntryValue | null): string[] {
  return String(raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export async function createAlbumAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const pastoralIdRaw = String(formData.get("pastoralId") ?? "").trim();
  const pastoralId =
    actor.role === "coordinator"
      ? pastoralIdRaw || actor.pastoralIds[0] || ""
      : pastoralIdRaw;

  try {
    await createAlbum(actor, {
      title: String(formData.get("title") ?? ""),
      date: String(formData.get("date") ?? ""),
      driveUrl: String(formData.get("driveUrl") ?? ""),
      ...(pastoralId ? { pastoralId } : {}),
      photographers: splitCsv(formData.get("photographers")),
      tags: splitCsv(formData.get("tags")),
      containsMinors: formData.get("containsMinors") === "on",
      status: "published",
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível cadastrar o álbum.",
    };
  }

  revalidatePath("/fotos");
  revalidatePath("/painel/fotos");
  return { ok: "Álbum cadastrado com sucesso.", submittedAt: Date.now() };
}

export async function updateAlbumAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  try {
    await updateAlbum(actor, id, {
      title: String(formData.get("title") ?? ""),
      date: String(formData.get("date") ?? ""),
      driveUrl: String(formData.get("driveUrl") ?? ""),
      photographers: splitCsv(formData.get("photographers")),
      tags: splitCsv(formData.get("tags")),
      containsMinors: formData.get("containsMinors") === "on",
      status: String(formData.get("status") ?? "published"),
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar o álbum.",
    };
  }

  revalidatePath("/fotos");
  revalidatePath("/painel/fotos");
  return { ok: "Álbum atualizado com sucesso.", submittedAt: Date.now() };
}

export async function archiveAlbumAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await archiveAlbum(actor, String(formData.get("albumId") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível arquivar o álbum.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/fotos");
  revalidatePath("/painel/fotos");
  return { ok: "Álbum arquivado.", submittedAt: Date.now() };
}

export async function restoreAlbumAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await restoreAlbum(actor, String(formData.get("albumId") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível restaurar o álbum.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/fotos");
  revalidatePath("/painel/fotos");
  return { ok: "Álbum restaurado.", submittedAt: Date.now() };
}

export async function deleteAlbumAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deleteAlbum(actor, String(formData.get("albumId") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir o álbum.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/fotos");
  revalidatePath("/painel/fotos");
  return { ok: "Álbum excluído definitivamente.", submittedAt: Date.now() };
}
