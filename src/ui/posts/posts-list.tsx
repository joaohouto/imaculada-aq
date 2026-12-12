"use client";

import * as React from "react";
import Link from "next/link";
import { PencilSimpleIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ContentStatus, PostCategory } from "@/domain/enums";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import type { FormActionState } from "@/ui/forms/form-feedback";
import { ToastActionForm } from "@/ui/forms/toast-action-form";

const CATEGORY_LABELS: Record<PostCategory, string> = {
  news: "Notícia",
  notice: "Aviso",
  abimc: "ABIMC",
  liturgy: "Liturgia",
  other: "Outros",
};

const STATUS_LABELS: Record<ContentStatus, string> = {
  draft: "Rascunho",
  published: "Publicado",
  archived: "Arquivado",
};

export interface PostListItem {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly summary: string;
  readonly category: PostCategory;
  readonly status: ContentStatus;
  readonly pinned: boolean;
}

type ServerFormAction = (
  prevState: FormActionState,
  formData: FormData,
) => Promise<FormActionState>;

export interface PostsListProps {
  readonly posts: readonly PostListItem[];
  readonly isAdmin: boolean;
  readonly publishAction: ServerFormAction;
  readonly unpublishAction: ServerFormAction;
  readonly archiveAction: ServerFormAction;
  readonly restoreAction: ServerFormAction;
  readonly deleteAction: ServerFormAction;
}

export function PostsList({
  posts,
  isAdmin,
  publishAction,
  unpublishAction,
  archiveAction,
  restoreAction,
  deleteAction,
}: PostsListProps) {
  const [showArchived, setShowArchived] = React.useState(false);

  const archivedCount = posts.filter((p) => p.status === "archived").length;
  const visiblePosts = showArchived
    ? posts
    : posts.filter((p) => p.status !== "archived");

  return (
    <div className="space-y-4">
      {archivedCount > 0 && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowArchived((prev) => !prev)}
          >
            {showArchived
              ? `Ocultar arquivadas (${archivedCount})`
              : `Mostrar arquivadas (${archivedCount})`}
          </Button>
        </div>
      )}

      {visiblePosts.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-sm text-[var(--color-tinta-suave)]">
            Nenhuma notícia ativa encontrada.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {visiblePosts.map((post) => (
            <Card key={post.id}>
              <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/painel/noticias/${post.id}`}
                      className="text-lg font-semibold text-[var(--color-azul-profundo)] underline underline-offset-4"
                    >
                      {post.title}
                    </Link>
                    <Badge variant="secondary">
                      {CATEGORY_LABELS[post.category]}
                    </Badge>
                    <Badge
                      variant={
                        post.status === "published"
                          ? "default"
                          : post.status === "archived"
                            ? "destructive"
                            : "outline"
                      }
                    >
                      {STATUS_LABELS[post.status]}
                    </Badge>
                    {post.pinned && <Badge variant="outline">Fixada</Badge>}
                  </div>
                  <p className="text-sm text-[var(--color-tinta-suave)]">
                    {post.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/painel/noticias/${post.id}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-field)] border border-[var(--color-borda)] px-3 text-sm font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
                  >
                    <PencilSimpleIcon
                      aria-hidden="true"
                      weight="regular"
                      className="size-4"
                    />
                    Editar
                  </Link>

                  {post.status === "published" && (
                    <>
                      <Link
                        href={`/noticias/${post.slug}`}
                        className="inline-flex min-h-9 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] px-3 text-sm font-semibold text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
                      >
                        Ver no site
                      </Link>
                      <ToastActionForm action={unpublishAction}>
                        <input type="hidden" name="postId" value={post.id} />
                        <Button type="submit" variant="outline" size="sm">
                          Despublicar
                        </Button>
                      </ToastActionForm>
                    </>
                  )}

                  {post.status === "draft" && (
                    <>
                      <ToastActionForm action={publishAction}>
                        <input type="hidden" name="postId" value={post.id} />
                        <Button type="submit" size="sm">
                          Publicar
                        </Button>
                      </ToastActionForm>
                      <ToastActionForm action={archiveAction}>
                        <input type="hidden" name="postId" value={post.id} />
                        <Button type="submit" variant="outline" size="sm">
                          Arquivar
                        </Button>
                      </ToastActionForm>
                    </>
                  )}

                  {post.status === "archived" && (
                    <ToastActionForm action={restoreAction}>
                      <input type="hidden" name="postId" value={post.id} />
                      <Button type="submit" variant="outline" size="sm">
                        Restaurar
                      </Button>
                    </ToastActionForm>
                  )}

                  {isAdmin && (
                    <ConfirmDeleteDialog
                      action={deleteAction}
                      hiddenFields={{ postId: post.id }}
                      entityLabel="notícia"
                      itemLabel={post.title}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
