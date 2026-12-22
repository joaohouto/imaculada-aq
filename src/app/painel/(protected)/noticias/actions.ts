"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  archivePost,
  createPost,
  deletePost,
  publishPost,
  restorePost,
  unpublishPost,
  updatePost,
} from "@/server/services/post-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

function revalidatePostPages(slug?: string): void {
  revalidatePath("/");
  revalidatePath("/noticias");
  revalidatePath("/abimc");
  revalidatePath("/sacramentos", "layout");
  revalidatePath("/painel/noticias");
  if (slug) {
    revalidatePath(`/noticias/${slug}`);
  }
}

export async function createPostAction(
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

  const publishNow = formData.get("publishNow") === "true";
  let createdSlug = "";

  try {
    const created = await createPost(actor, {
      title: String(formData.get("title") ?? ""),
      summary: String(formData.get("summary") ?? ""),
      bodyHtml: String(formData.get("bodyHtml") ?? ""),
      coverPublicId: String(formData.get("coverPublicId") ?? ""),
      coverAlt: String(formData.get("coverAlt") ?? ""),
      category: String(formData.get("category") ?? "news"),
      sacramentSlug: String(formData.get("sacramentSlug") ?? ""),
      expiresAt: String(formData.get("expiresAt") ?? ""),
      ...(pastoralId ? { pastoralId } : {}),
      pinned: formData.get("pinned") === "on",
    });
    createdSlug = created.slug;

    if (publishNow) {
      await publishPost(actor, created.id);
    }
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível salvar a notícia.",
      submittedAt: Date.now(),
    };
  }

  revalidatePostPages(createdSlug);
  return {
    ok: publishNow ? "Notícia publicada com sucesso." : "Rascunho salvo.",
    submittedAt: Date.now(),
  };
}

export async function updatePostAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const updated = await updatePost(actor, postId, {
      title: String(formData.get("title") ?? ""),
      summary: String(formData.get("summary") ?? ""),
      bodyHtml: String(formData.get("bodyHtml") ?? ""),
      coverPublicId: String(formData.get("coverPublicId") ?? ""),
      coverAlt: String(formData.get("coverAlt") ?? ""),
      category: String(formData.get("category") ?? "news"),
      sacramentSlug: String(formData.get("sacramentSlug") ?? ""),
      expiresAt: String(formData.get("expiresAt") ?? ""),
      pinned: formData.get("pinned") === "on",
    });
    slug = updated.slug;
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar a notícia.",
      submittedAt: Date.now(),
    };
  }

  revalidatePostPages(slug);
  revalidatePath(`/painel/noticias/${postId}`);
  return { ok: "Notícia atualizada com sucesso.", submittedAt: Date.now() };
}

export async function publishPostAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const updated = await publishPost(actor, postId);
    slug = updated.slug;
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível publicar a notícia.",
      submittedAt: Date.now(),
    };
  }

  revalidatePostPages(slug);
  return { ok: "Notícia publicada.", submittedAt: Date.now() };
}

export async function unpublishPostAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const updated = await unpublishPost(actor, postId);
    slug = updated.slug;
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível despublicar a notícia.",
      submittedAt: Date.now(),
    };
  }

  revalidatePostPages(slug);
  return { ok: "Notícia despublicada.", submittedAt: Date.now() };
}

export async function archivePostAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const updated = await archivePost(actor, postId);
    slug = updated.slug;
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível arquivar a notícia.",
      submittedAt: Date.now(),
    };
  }

  revalidatePostPages(slug);
  return { ok: "Notícia arquivada.", submittedAt: Date.now() };
}

export async function restorePostAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const updated = await restorePost(actor, postId);
    slug = updated.slug;
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível restaurar a notícia.",
      submittedAt: Date.now(),
    };
  }

  revalidatePostPages(slug);
  return {
    ok: "Notícia restaurada como rascunho.",
    submittedAt: Date.now(),
  };
}

export async function deletePostAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const removed = await deletePost(actor, postId);
    slug = removed.slug;
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir a notícia.",
      submittedAt: Date.now(),
    };
  }

  revalidatePostPages(slug);
  return {
    ok: "Notícia excluída definitivamente.",
    submittedAt: Date.now(),
  };
}
