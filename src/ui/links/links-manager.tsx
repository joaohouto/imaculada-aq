"use client";

import * as React from "react";
import { PencilSimpleIcon, XIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LinkItemDto } from "@/server/schemas/banner-link.schema";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { DatePicker } from "@/ui/forms/date-picker";
import {
  FormFeedback,
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { LINK_ICON_OPTIONS } from "@/ui/links/link-icon";

interface LinksManagerProps {
  readonly items: readonly LinkItemDto[];
  readonly createAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly updateAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly toggleActiveAction: (formData: FormData) => Promise<void>;
}

function EditLinkRow({
  item,
  updateAction,
  toggleActiveAction,
}: {
  readonly item: LinkItemDto;
  readonly updateAction: LinksManagerProps["updateAction"];
  readonly toggleActiveAction: LinksManagerProps["toggleActiveAction"];
}) {
  const [editing, setEditing] = React.useState(false);
  const [state, formAction, pending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await updateAction(prev, formData);
      if (res.ok) setEditing(false);
      return res;
    },
    INITIAL_FORM_STATE,
  );

  return (
    <Card>
      <CardContent className="space-y-4 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {item.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.imageUrl}
                alt=""
                aria-hidden="true"
                className="size-10 rounded object-cover"
              />
            ) : null}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">Ordem {item.order}</Badge>
                <span className="font-semibold text-[var(--color-azul-profundo)]">
                  {item.label}
                </span>
                {item.icon && <Badge variant="secondary">{item.icon}</Badge>}
                {!item.active && <Badge variant="destructive">Arquivado</Badge>}
              </div>
              <p className="text-sm text-[var(--color-tinta-suave)]">
                {item.url}
                {item.startDate || item.endDate
                  ? ` · ${item.startDate ?? "sem início"} a ${item.endDate ?? "sem fim"}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? (
                <>
                  <XIcon aria-hidden="true" weight="light" className="size-4" />
                  Cancelar
                </>
              ) : (
                <>
                  <PencilSimpleIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-4"
                  />
                  Editar
                </>
              )}
            </Button>

            <form action={toggleActiveAction}>
              <input type="hidden" name="id" value={item.id} />
              <input
                type="hidden"
                name="active"
                value={item.active ? "false" : "true"}
              />
              <Button
                type="submit"
                size="sm"
                variant={item.active ? "destructive" : "outline"}
              >
                {item.active ? "Arquivar" : "Reativar"}
              </Button>
            </form>
          </div>
        </div>

        {!editing && state.ok && <FormFeedback state={state} />}

        {editing && (
          <form
            action={formAction}
            className="grid gap-4 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-2"
          >
            <input type="hidden" name="id" value={item.id} />
            <input
              type="hidden"
              name="active"
              value={item.active ? "true" : "false"}
            />

            <div className="sm:col-span-2">
              <FormFeedback state={state} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-link-label-${item.id}`}>Rótulo</Label>
              <Input
                id={`edit-link-label-${item.id}`}
                name="label"
                required
                defaultValue={item.label}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-link-url-${item.id}`}>
                URL (comece com / ou https://)
              </Label>
              <Input
                id={`edit-link-url-${item.id}`}
                name="url"
                required
                defaultValue={item.url}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-link-icon-${item.id}`}>Ícone</Label>
              <FormSelect
                id={`edit-link-icon-${item.id}`}
                name="icon"
                defaultValue={item.icon ?? ""}
                options={LINK_ICON_OPTIONS}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-link-order-${item.id}`}>Ordem</Label>
              <Input
                id={`edit-link-order-${item.id}`}
                name="order"
                type="number"
                min={0}
                max={999}
                defaultValue={item.order}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                id={`edit-link-image-${item.id}`}
                name="imageUrl"
                label="Imagem de preview (opcional)"
                folder="links"
                defaultValue={item.imageUrl ?? ""}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-link-start-${item.id}`}>
                Início (opcional)
              </Label>
              <DatePicker
                id={`edit-link-start-${item.id}`}
                name="startDate"
                defaultValue={item.startDate ?? ""}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-link-end-${item.id}`}>Fim (opcional)</Label>
              <DatePicker
                id={`edit-link-end-${item.id}`}
                name="endDate"
                defaultValue={item.endDate ?? ""}
              />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={pending}>
                {pending ? "Salvando..." : "Salvar alterações"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export function LinksManager({
  items,
  createAction,
  updateAction,
  toggleActiveAction,
}: LinksManagerProps) {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [label, setLabel] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [icon, setIcon] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [order, setOrder] = React.useState("0");
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [createState, createFormAction, createPending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await createAction(prev, formData);
      if (res.ok) {
        setLabel("");
        setUrl("");
        setIcon("");
        setImageUrl("");
        setOrder("0");
        setStartDate("");
        setEndDate("");
        setCreateOpen(false);
      }
      return res;
    },
    INITIAL_FORM_STATE,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">
          Botões cadastrados ({items.length})
        </h2>
        <CreateDialog
          triggerLabel="Novo botão"
          title="Adicionar botão ao linktree"
          description="Os botões ativos dentro do período aparecem automaticamente em /links."
          open={createOpen}
          onOpenChange={setCreateOpen}
        >
          <form action={createFormAction} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormFeedback state={createState} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-label">Rótulo do botão</Label>
              <Input
                id="link-label"
                name="label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Ex.: Novena da Padroeira 2026"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-url">URL (comece com / ou https://)</Label>
              <Input
                id="link-url"
                name="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="/horarios ou https://..."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-icon">Ícone (Phosphor)</Label>
              <FormSelect
                id="link-icon"
                name="icon"
                value={icon}
                onValueChange={setIcon}
                options={LINK_ICON_OPTIONS}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-order">Ordem</Label>
              <Input
                id="link-order"
                name="order"
                type="number"
                min={0}
                max={999}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                id="link-image"
                name="imageUrl"
                label="Imagem de preview (opcional)"
                folder="links"
                value={imageUrl}
                onValueChange={setImageUrl}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-start">Início (opcional)</Label>
              <DatePicker
                id="link-start"
                name="startDate"
                value={startDate}
                onValueChange={setStartDate}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-end">Fim (opcional)</Label>
              <DatePicker
                id="link-end"
                name="endDate"
                value={endDate}
                onValueChange={setEndDate}
              />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={createPending}>
                {createPending ? "Adicionando..." : "Adicionar botão"}
              </Button>
            </div>
          </form>
        </CreateDialog>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <EditLinkRow
            key={item.id}
            item={item}
            updateAction={updateAction}
            toggleActiveAction={toggleActiveAction}
          />
        ))}
      </div>
    </div>
  );
}
