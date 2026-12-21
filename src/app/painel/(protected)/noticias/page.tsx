import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { POST_CATEGORIES, type PostCategory } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { SACRAMENT_LABELS, SACRAMENT_SLUGS } from "@/domain/sacraments/schema";
import { getSessionUser } from "@/server/auth/session";
import { listPanelPosts } from "@/server/services/post-service";
import { RichTextEditor } from "@/ui/editor/rich-text-editor";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { DatePicker } from "@/ui/forms/date-picker";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { ToastActionForm } from "@/ui/forms/toast-action-form";
import { PostsList } from "@/ui/posts/posts-list";
import {
  archivePostAction,
  createPostAction,
  deletePostAction,
  publishPostAction,
  restorePostAction,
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

export default async function PanelPostsPage() {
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

  const posts = await listPanelPosts(actor);
  const isAdmin = can(actor, "delete", { type: "post" });

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Notícias</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Publicação direta com sanitização automática de HTML. Coordenadores
          gerenciam apenas notícias da própria pastoral.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">
            Notícias cadastradas ({posts.length})
          </h2>
          <CreateDialog
            triggerLabel="Nova notícia"
            title="Nova notícia"
            description="Salve como rascunho ou publique imediatamente no site."
            maxWidthClass="sm:max-w-3xl"
          >
            <ToastActionForm
              action={createPostAction}
              resetOnSuccess
              className="space-y-4"
            >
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

                <div className="space-y-1.5">
                  <Label htmlFor="post-sacrament">
                    Ligar a um sacramento (opcional)
                  </Label>
                  <FormSelect
                    id="post-sacrament"
                    name="sacramentSlug"
                    defaultValue=""
                    options={[
                      { value: "", label: "Nenhum sacramento" },
                      ...SACRAMENT_SLUGS.map((slug) => ({
                        value: slug,
                        label: SACRAMENT_LABELS[slug],
                      })),
                    ]}
                  />
                  <p className="text-xs text-[var(--color-tinta-suave)]">
                    Quando vinculada, a notícia ganha destaque na página de
                    informações do sacramento — útil para divulgar cursos de
                    formação de batizado, padrinhos, noivos, etc.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-expires">
                    Mostrar aviso até (opcional)
                  </Label>
                  <DatePicker id="post-expires" name="expiresAt" />
                </div>

                <div className="space-y-3 sm:col-span-2">
                  <ImageUploadField
                    id="post-cover"
                    name="coverPublicId"
                    label="Foto de capa (opcional — somente por envio)"
                    folder="posts"
                    allowManualUrl={false}
                    crop={{
                      aspectRatio: 16 / 9,
                      outputWidth: 1280,
                      outputHeight: 720,
                    }}
                  />
                  <div className="space-y-1.5">
                    <Label htmlFor="post-cover-alt">
                      Texto alternativo da capa (obrigatório quando houver foto)
                    </Label>
                    <Input
                      id="post-cover-alt"
                      name="coverAlt"
                      maxLength={240}
                      placeholder="Descreva a foto de capa para leitores de tela"
                      className="min-h-11 bg-[var(--color-branco)]"
                    />
                  </div>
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
            </ToastActionForm>
          </CreateDialog>
        </div>

        <PostsList
          posts={posts.map((p) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            summary: p.summary,
            category: p.category,
            status: p.status,
            pinned: p.pinned,
          }))}
          isAdmin={isAdmin}
          publishAction={publishPostAction}
          unpublishAction={unpublishPostAction}
          archiveAction={archivePostAction}
          restoreAction={restorePostAction}
          deleteAction={deletePostAction}
        />
      </div>
    </section>
  );
}
