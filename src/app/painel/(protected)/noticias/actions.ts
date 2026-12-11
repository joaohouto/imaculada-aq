"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  archivePost,
  createPost,
  publishPost,
  unpublishPost,
  updatePost,
} from "@/server/services/post-service";

function revalidatePostPages(slug?: string): void {
  revalidatePath("/");
  revalidatePath("/noticias");
  revalidatePath("/abimc");
  revalidatePath("/painel/noticias");
  if (slug) {
    revalidatePath(`/noticias/${slug}`);
  }
}

function redirectWithFeedback(
  path: string,
  params: { ok?: string; erro?: string },
): never {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.erro) query.set("erro", params.erro);
  redirect(`${path}?${query.toString()}`);
}

export async function createPostAction(formData: FormData): Promise<void> {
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
      category: String(formData.get("category") ?? "news"),
      ...(pastoralId ? { pastoralId } : {}),
      pinned: formData.get("pinned") === "on",
    });
    createdSlug = created.slug;

    if (publishNow) {
      await publishPost(actor, created.id);
    }
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível salvar a notícia.";
    redirectWithFeedback("/painel/noticias", { erro: message });
  }

  revalidatePostPages(createdSlug);
  redirectWithFeedback("/painel/noticias", {
    ok: publishNow ? "Notícia publicada com sucesso." : "Rascunho salvo.",
  });
}

export async function updatePostAction(formData: FormData): Promise<void> {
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
      category: String(formData.get("category") ?? "news"),
      pinned: formData.get("pinned") === "on",
    });
    slug = updated.slug;
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível atualizar a notícia.";
    redirectWithFeedback(`/painel/noticias/${postId}`, { erro: message });
  }

  revalidatePostPages(slug);
  redirectWithFeedback(`/painel/noticias/${postId}`, {
    ok: "Notícia atualizada com sucesso.",
  });
}

export async function publishPostAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();
  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const updated = await publishPost(actor, postId);
    slug = updated.slug;
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível publicar a notícia.";
    redirectWithFeedback("/painel/noticias", { erro: message });
  }

  revalidatePostPages(slug);
  redirectWithFeedback("/painel/noticias", { ok: "Notícia publicada." });
}

export async function unpublishPostAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();
  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const updated = await unpublishPost(actor, postId);
    slug = updated.slug;
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível despublicar a notícia.";
    redirectWithFeedback("/painel/noticias", { erro: message });
  }

  revalidatePostPages(slug);
  redirectWithFeedback("/painel/noticias", { ok: "Notícia despublicada." });
}

export async function archivePostAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();
  const postId = String(formData.get("postId") ?? "");
  let slug = "";

  try {
    const updated = await archivePost(actor, postId);
    slug = updated.slug;
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível arquivar a notícia.";
    redirectWithFeedback("/painel/noticias", { erro: message });
  }

  revalidatePostPages(slug);
  redirectWithFeedback("/painel/noticias", { ok: "Notícia arquivada." });
}
