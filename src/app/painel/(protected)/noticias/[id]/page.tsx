import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { POST_CATEGORIES, type PostCategory } from "@/domain/enums";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import { getSessionUser } from "@/server/auth/session";
import { getPanelPostById } from "@/server/services/post-service";
import { RichTextEditor } from "@/ui/editor/rich-text-editor";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { updatePostAction } from "../actions";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<PostCategory, string> = {
  news: "Notícia",
  notice: "Aviso",
  abimc: "ABIMC",
  liturgy: "Liturgia",
  other: "Outros",
};

export default async function EditPanelPostPage({
  params,
  searchParams,
}: {
  readonly params: Promise<{ id: string }>;
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }

  const [{ id }, query] = await Promise.all([params, searchParams]);

  let post;
  try {
    post = await getPanelPostById(actor, id);
  } catch (error: unknown) {
    if (error instanceof ForbiddenError) {
      redirect("/painel/proibido");
    }
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  return (
    <section className="space-y-6">
      <Link
        href="/painel/noticias"
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
      >
        <ArrowLeftIcon aria-hidden="true" weight="fill" className="size-4" />
        Voltar para notícias
      </Link>

      <h1 className="text-3xl font-semibold">Editar notícia</h1>

      {query.ok && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
        >
          <CheckCircleIcon
            aria-hidden="true"
            weight="fill"
            className="size-5"
          />
          <span>{query.ok}</span>
        </div>
      )}

      {query.erro && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] px-4 py-3 text-sm font-semibold text-[var(--color-alerta)]"
        >
          <WarningCircleIcon
            aria-hidden="true"
            weight="fill"
            className="size-5"
          />
          <span>{query.erro}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{post.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updatePostAction} className="space-y-4">
            <input type="hidden" name="postId" value={post.id} />

            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Título</Label>
              <Input
                id="edit-title"
                name="title"
                required
                defaultValue={post.title}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-summary">Resumo</Label>
              <Input
                id="edit-summary"
                name="summary"
                required
                defaultValue={post.summary}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-category">Categoria</Label>
                <FormSelect
                  id="edit-category"
                  name="category"
                  defaultValue={post.category}
                  options={POST_CATEGORIES.map((cat) => ({
                    value: cat,
                    label: CATEGORY_LABELS[cat],
                  }))}
                />
              </div>

              <div className="flex items-center gap-2 pt-6">
                <input
                  id="edit-pinned"
                  name="pinned"
                  type="checkbox"
                  defaultChecked={post.pinned}
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                <Label htmlFor="edit-pinned">Fixar em destaque</Label>
              </div>
            </div>

            <ImageUploadField
              id="edit-cover"
              name="coverPublicId"
              label="Foto de capa (opcional)"
              folder="posts"
              defaultValue={post.coverPublicId ?? ""}
            />

            <div className="space-y-1.5">
              <Label id="edit-body-label">Conteúdo</Label>
              <RichTextEditor
                name="bodyHtml"
                labelId="edit-body-label"
                initialHtml={post.bodyHtml}
              />
            </div>

            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
