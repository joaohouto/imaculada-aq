import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircleIcon,
  NewspaperIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  POST_CATEGORIES,
  type ContentStatus,
  type PostCategory,
} from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelPosts } from "@/server/services/post-service";
import { RichTextEditor } from "@/ui/editor/rich-text-editor";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import {
  archivePostAction,
  createPostAction,
  publishPostAction,
  unpublishPostAction,
} from "./actions";

export const dynamic = "force-dynamic";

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

export default async function PanelPostsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }

  const canAccessPosts =
    can(actor, "read", { type: "post" }) ||
    (actor.role === "coordinator" && actor.pastoralIds.length > 0);
  if (!canAccessPosts) {
    redirect("/painel/proibido");
  }

  const [posts, params] = await Promise.all([
    listPanelPosts(actor),
    searchParams,
  ]);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Notícias e avisos</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Publicação direta com sanitização automática de HTML. Coordenadores
          gerenciam apenas notícias da própria pastoral.
        </p>
      </div>

      {params.ok && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
        >
          <CheckCircleIcon
            aria-hidden="true"
            weight="fill"
            className="size-5"
          />
          <span>{params.ok}</span>
        </div>
      )}

      {params.erro && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] px-4 py-3 text-sm font-semibold text-[var(--color-alerta)]"
        >
          <WarningCircleIcon
            aria-hidden="true"
            weight="fill"
            className="size-5"
          />
          <span>{params.erro}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <NewspaperIcon
              aria-hidden="true"
              weight="fill"
              className="size-5"
            />
            Nova notícia
          </CardTitle>
          <CardDescription>
            Salve como rascunho ou publique imediatamente no site.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createPostAction} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="post-title">Título</Label>
                <Input
                  id="post-title"
                  name="title"
                  required
                  minLength={3}
                  placeholder="Ex.: Campanha do Agasalho ABIMC 2026"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="post-summary">Resumo curto</Label>
                <Input
                  id="post-summary"
                  name="summary"
                  required
                  minLength={10}
                  placeholder="Aparece na listagem de notícias e nas redes sociais."
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="post-category">Categoria</Label>
                <FormSelect
                  id="post-category"
                  name="category"
                  defaultValue="news"
                  options={POST_CATEGORIES.map((cat) => ({
                    value: cat,
                    label: CATEGORY_LABELS[cat],
                  }))}
                />
              </div>

              <div className="flex items-center gap-2 pt-6">
                <input
                  id="post-pinned"
                  name="pinned"
                  type="checkbox"
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                <Label htmlFor="post-pinned">
                  Fixar em destaque (ex.: campanhas da ABIMC)
                </Label>
              </div>

              <div className="sm:col-span-2">
                <ImageUploadField
                  id="post-cover"
                  name="coverPublicId"
                  label="Foto de capa (opcional)"
                  folder="posts"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label id="post-body-label">Conteúdo da notícia</Label>
              <RichTextEditor
                name="bodyHtml"
                labelId="post-body-label"
                initialHtml="<p>Escreva aqui o texto da notícia...</p>"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" name="publishNow" value="true">
                Publicar notícia
              </Button>
              <Button
                type="submit"
                name="publishNow"
                value="false"
                variant="outline"
              >
                Salvar rascunho
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Notícias cadastradas ({posts.length})
        </h2>

        <div className="space-y-3">
          {posts.map((post) => (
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
                        post.status === "published" ? "default" : "outline"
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
                  {post.status === "published" && (
                    <>
                      <Link
                        href={`/noticias/${post.slug}`}
                        className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] px-3 text-sm font-semibold text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
                      >
                        Ver no site
                      </Link>
                      <form action={unpublishPostAction}>
                        <input type="hidden" name="postId" value={post.id} />
                        <Button type="submit" variant="outline" size="sm">
                          Despublicar
                        </Button>
                      </form>
                    </>
                  )}

                  {post.status === "draft" && (
                    <form action={publishPostAction}>
                      <input type="hidden" name="postId" value={post.id} />
                      <Button type="submit" size="sm">
                        Publicar
                      </Button>
                    </form>
                  )}

                  {post.status !== "archived" && (
                    <form action={archivePostAction}>
                      <input type="hidden" name="postId" value={post.id} />
                      <Button type="submit" variant="destructive" size="sm">
                        Arquivar
                      </Button>
                    </form>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
