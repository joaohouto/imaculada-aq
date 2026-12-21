import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { POST_CATEGORIES, type PostCategory } from "@/domain/enums";
import { SACRAMENT_LABELS, SACRAMENT_SLUGS } from "@/domain/sacraments/schema";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import { getSessionUser } from "@/server/auth/session";
import { getPanelPostById } from "@/server/services/post-service";
import { RichTextEditor } from "@/ui/editor/rich-text-editor";
import { DatePicker } from "@/ui/forms/date-picker";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { ToastActionForm } from "@/ui/forms/toast-action-form";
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
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }

  const { id } = await params;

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
        <ArrowLeftIcon aria-hidden="true" weight="light" className="size-4" />
        Voltar para notícias
      </Link>

      <h1 className="text-3xl font-semibold">Editar notícia</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{post.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <ToastActionForm action={updatePostAction} className="space-y-4">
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-sacrament">
                  Ligar a um sacramento (opcional)
                </Label>
                <FormSelect
                  id="edit-sacrament"
                  name="sacramentSlug"
                  defaultValue={post.sacramentSlug ?? ""}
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
                <Label htmlFor="edit-expires">
                  Mostrar aviso até (opcional)
                </Label>
                <DatePicker
                  id="edit-expires"
                  name="expiresAt"
                  defaultValue={post.expiresAt ?? ""}
                />
              </div>
            </div>

            <ImageUploadField
              id="edit-cover"
              name="coverPublicId"
              label="Foto de capa (opcional — somente por envio)"
              folder="posts"
              defaultValue={post.coverPublicId ?? ""}
              allowManualUrl={false}
              crop={{
                aspectRatio: 16 / 9,
                outputWidth: 1280,
                outputHeight: 720,
              }}
            />

            <div className="space-y-1.5">
              <Label htmlFor="edit-cover-alt">
                Texto alternativo da capa (obrigatório quando houver foto)
              </Label>
              <Input
                id="edit-cover-alt"
                name="coverAlt"
                maxLength={240}
                defaultValue={post.coverAlt ?? ""}
                placeholder="Descreva a foto de capa para leitores de tela"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label id="edit-body-label">Conteúdo</Label>
              <RichTextEditor
                name="bodyHtml"
                labelId="edit-body-label"
                initialHtml={post.bodyHtml}
              />
            </div>

            <Button type="submit">Salvar alterações</Button>
          </ToastActionForm>
        </CardContent>
      </Card>
    </section>
  );
}
