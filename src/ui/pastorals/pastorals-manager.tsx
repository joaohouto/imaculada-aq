"use client";

import * as React from "react";
import Link from "next/link";
import { PencilSimpleIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PASTORAL_KINDS, type PastoralKind } from "@/domain/enums";
import type { PastoralDto } from "@/server/schemas/pastoral.schema";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import { CreateDialog } from "@/ui/forms/create-dialog";
import {
  FormFeedback,
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { ToastActionForm } from "@/ui/forms/toast-action-form";

const KIND_LABELS: Record<PastoralKind, string> = {
  pastoral: "Pastoral",
  movement: "Movimento",
  service: "Serviço",
};

type ServerFormAction = (
  prevState: FormActionState,
  formData: FormData,
) => Promise<FormActionState>;

interface PastoralsManagerProps {
  readonly pastorals: readonly PastoralDto[];
  readonly canCreate: boolean;
  readonly canArchive: boolean;
  readonly isAdmin: boolean;
  readonly createAction: ServerFormAction;
  readonly updateAction: ServerFormAction;
  readonly archiveAction: ServerFormAction;
  readonly restoreAction: ServerFormAction;
  readonly deleteAction: ServerFormAction;
}

function EditPastoralDialog({
  item,
  updateAction,
}: {
  readonly item: PastoralDto;
  readonly updateAction: ServerFormAction;
}) {
  const [open, setOpen] = React.useState(false);
  const [state, formAction, pending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await updateAction(prev, formData);
      if (res.ok) setOpen(false);
      return res;
    },
    INITIAL_FORM_STATE,
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button type="button" variant="outline" size="sm" />}
      >
        <PencilSimpleIcon
          aria-hidden="true"
          weight="regular"
          className="size-4"
        />
        Editar
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar pastoral</DialogTitle>
          <DialogDescription>
            Atualize os dados de {item.name}. Contatos públicos só aparecem no
            site quando há consentimento explícito (LGPD).
          </DialogDescription>
        </DialogHeader>
        <form
          key={`${item.id}-${open}`}
          action={formAction}
          className="grid gap-4 sm:grid-cols-2"
        >
          <input type="hidden" name="pastoralId" value={item.id} />

          <div className="sm:col-span-2">
            <FormFeedback state={state} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`edit-pastoral-name-${item.id}`}>Nome</Label>
            <Input
              id={`edit-pastoral-name-${item.id}`}
              name="name"
              required
              defaultValue={item.name}
              className="min-h-11 bg-[var(--color-branco)]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`edit-pastoral-kind-${item.id}`}>Tipo</Label>
            <FormSelect
              id={`edit-pastoral-kind-${item.id}`}
              name="kind"
              defaultValue={item.kind}
              options={PASTORAL_KINDS.map((k) => ({
                value: k,
                label: KIND_LABELS[k],
              }))}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor={`edit-pastoral-desc-${item.id}`}>Descrição</Label>
            <Textarea
              id={`edit-pastoral-desc-${item.id}`}
              name="description"
              rows={3}
              defaultValue={item.description}
              className="bg-[var(--color-branco)]"
            />
          </div>

          <div className="sm:col-span-2">
            <ImageUploadField
              id={`edit-pastoral-photo-${item.id}`}
              name="photoUrl"
              folder="institutional"
              label="Imagem da pastoral (opcional)"
              defaultValue={item.photoUrl ?? ""}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor={`edit-pastoral-contact-${item.id}`}>
              Contato público (opcional)
            </Label>
            <Input
              id={`edit-pastoral-contact-${item.id}`}
              name="publicContact"
              defaultValue={item.publicContact ?? ""}
              className="min-h-11 bg-[var(--color-branco)]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                name="contactConsent"
                defaultChecked={item.contactConsent}
                className="size-5 accent-[var(--color-azul-mariano)]"
              />
              Exibir contato no site (consentimento LGPD)
            </label>
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando..." : "Salvar alterações"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PastoralsManager({
  pastorals,
  canCreate,
  canArchive,
  isAdmin,
  createAction,
  updateAction,
  archiveAction,
  restoreAction,
  deleteAction,
}: PastoralsManagerProps) {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [showArchived, setShowArchived] = React.useState(false);
  const [createState, createFormAction, createPending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await createAction(prev, formData);
      if (res.ok) setCreateOpen(false);
      return res;
    },
    INITIAL_FORM_STATE,
  );

  const archivedCount = pastorals.filter((p) => !p.active).length;
  const visiblePastorals = showArchived
    ? pastorals
    : pastorals.filter((p) => p.active);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">
            Cadastradas ({visiblePastorals.length})
          </h2>
          {archivedCount > 0 && (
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
          )}
        </div>

        {canCreate && (
          <CreateDialog
            triggerLabel="Nova pastoral"
            title="Nova pastoral, movimento ou serviço"
            description="Contatos públicos só aparecem no site com consentimento explícito."
            open={createOpen}
            onOpenChange={setCreateOpen}
          >
            <form
              key={String(createOpen)}
              action={createFormAction}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <FormFeedback state={createState} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pastoral-name">Nome</Label>
                <Input
                  id="pastoral-name"
                  name="name"
                  required
                  placeholder="Ex.: Pastoral da Comunicação (Pascom)"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pastoral-kind">Tipo</Label>
                <FormSelect
                  id="pastoral-kind"
                  name="kind"
                  defaultValue="pastoral"
                  options={PASTORAL_KINDS.map((k) => ({
                    value: k,
                    label: KIND_LABELS[k],
                  }))}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="pastoral-desc">Descrição</Label>
                <Textarea
                  id="pastoral-desc"
                  name="description"
                  rows={3}
                  placeholder="O que esta pastoral realiza na paróquia"
                  className="bg-[var(--color-branco)]"
                />
              </div>

              <div className="sm:col-span-2">
                <ImageUploadField
                  id="pastoral-photo"
                  name="photoUrl"
                  folder="institutional"
                  label="Imagem da pastoral (opcional)"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="pastoral-contact">
                  Contato público (opcional)
                </Label>
                <Input
                  id="pastoral-contact"
                  name="publicContact"
                  placeholder="Ex.: Nome e telefone ou e-mail"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    name="contactConsent"
                    className="size-5 accent-[var(--color-azul-mariano)]"
                  />
                  Há consentimento explícito para exibir este contato
                  publicamente (LGPD)
                </label>
              </div>

              <div className="sm:col-span-2">
                <Button type="submit" disabled={createPending}>
                  {createPending ? "Cadastrando..." : "Cadastrar pastoral"}
                </Button>
              </div>
            </form>
          </CreateDialog>
        )}
      </div>

      <div className="space-y-3">
        {visiblePastorals.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-semibold text-[var(--color-azul-profundo)]">
                    {item.name}
                  </span>
                  <Badge variant="secondary">{KIND_LABELS[item.kind]}</Badge>
                  {!item.active && (
                    <Badge variant="destructive">Arquivada</Badge>
                  )}
                </div>
                {item.description && (
                  <p className="max-w-[65ch] text-sm text-[var(--color-tinta-suave)]">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <EditPastoralDialog item={item} updateAction={updateAction} />

                {canArchive &&
                  (item.active ? (
                    <ToastActionForm action={archiveAction}>
                      <input type="hidden" name="pastoralId" value={item.id} />
                      <Button type="submit" variant="outline" size="sm">
                        Arquivar
                      </Button>
                    </ToastActionForm>
                  ) : (
                    <ToastActionForm action={restoreAction}>
                      <input type="hidden" name="pastoralId" value={item.id} />
                      <Button type="submit" variant="outline" size="sm">
                        Restaurar
                      </Button>
                    </ToastActionForm>
                  ))}

                {isAdmin && (
                  <ConfirmDeleteDialog
                    action={deleteAction}
                    hiddenFields={{ pastoralId: item.id }}
                    entityLabel="pastoral"
                    itemLabel={item.name}
                  />
                )}

                {item.active && (
                  <Link
                    href={`/pastorais/${item.slug}`}
                    className="inline-flex min-h-9 items-center px-2 text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    Ver página
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
