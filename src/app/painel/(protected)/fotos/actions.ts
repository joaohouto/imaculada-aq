"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import { archiveAlbum, createAlbum } from "@/server/services/album-service";

function revalidatePhotoPages(): void {
  revalidatePath("/");
  revalidatePath("/fotos");
  revalidatePath("/painel/fotos");
}

function redirectWithFeedback(params: { ok?: string; erro?: string }): never {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.erro) query.set("erro", params.erro);
  redirect(`/painel/fotos?${query.toString()}`);
}

export async function createAlbumAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const pastoralIdRaw = String(formData.get("pastoralId") ?? "").trim();
  const pastoralId =
    actor.role === "coordinator"
      ? pastoralIdRaw || actor.pastoralIds[0] || ""
      : pastoralIdRaw;

  const photographers = String(formData.get("photographers") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  try {
    await createAlbum(actor, {
      title: String(formData.get("title") ?? ""),
      date: String(formData.get("date") ?? ""),
      driveUrl: String(formData.get("driveUrl") ?? ""),
      ...(pastoralId ? { pastoralId } : {}),
      photographers,
      tags,
      containsMinors: formData.get("containsMinors") === "on",
      status: "published",
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível cadastrar o álbum.";
    redirectWithFeedback({ erro: message });
  }

  revalidatePhotoPages();
  redirectWithFeedback({ ok: "Álbum cadastrado com sucesso." });
}

export async function archiveAlbumAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();
  const albumId = String(formData.get("albumId") ?? "");

  try {
    await archiveAlbum(actor, albumId);
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível arquivar o álbum.";
    redirectWithFeedback({ erro: message });
  }

  revalidatePhotoPages();
  redirectWithFeedback({ ok: "Álbum arquivado." });
}
