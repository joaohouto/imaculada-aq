"use client";

import * as React from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  DotsSixVerticalIcon,
  PencilSimpleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  LinkImageLayout,
  LinkItemDto,
} from "@/server/schemas/banner-link.schema";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { DatePicker } from "@/ui/forms/date-picker";
import {
  FormFeedback,
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { IconPicker } from "@/ui/links/icon-picker";
import { LinkCardPreview } from "@/ui/links/link-card-preview";
import { LinkIcon } from "@/ui/links/link-icon";

const IMAGE_LAYOUT_OPTIONS = [
  { value: "icon", label: "Substituir ícone (miniatura)" },
  { value: "banner", label: "Acima do texto (largura total)" },
] as const;

interface LinksManagerProps {
  readonly items: readonly LinkItemDto[];
  readonly isAdmin: boolean;
  readonly createAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly updateAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly reorderAction: (orderedIds: string[]) => Promise<FormActionState>;
  readonly toggleActiveAction: (formData: FormData) => Promise<void>;
  readonly deleteAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
}

function EditLinkRow({
  item,
  index,
  total,
  isAdmin,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMove,
  updateAction,
  toggleActiveAction,
  deleteAction,
}: {
  readonly item: LinkItemDto;
  readonly index: number;
  readonly total: number;
  readonly isAdmin: boolean;
  readonly isDragging: boolean;
  readonly isDragOver: boolean;
  readonly onDragStart: () => void;
  readonly onDragOver: (e: React.DragEvent) => void;
  readonly onDrop: () => void;
  readonly onDragEnd: () => void;
  readonly onMove: (direction: -1 | 1) => void;
  readonly updateAction: LinksManagerProps["updateAction"];
  readonly toggleActiveAction: LinksManagerProps["toggleActiveAction"];
  readonly deleteAction: LinksManagerProps["deleteAction"];
}) {
  const [editing, setEditing] = React.useState(false);
  const [label, setLabel] = React.useState(item.label);
  const [url, setUrl] = React.useState(item.url);
  const [icon, setIcon] = React.useState(item.icon ?? "");
  const [imageUrl, setImageUrl] = React.useState(item.imageUrl ?? "");
  const [imageLayout, setImageLayout] = React.useState<LinkImageLayout>(
    item.imageLayout ?? "icon",
  );

  const [state, formAction, pending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await updateAction(prev, formData);
      if (res.ok) setEditing(false);
      return res;
    },
    INITIAL_FORM_STATE,
  );

  return (
    <Card
      draggable={!editing}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`transition-[border-color,background-color,opacity] duration-150 ${
        isDragging ? "opacity-50" : ""
      } ${isDragOver ? "ring-2 ring-[var(--color-azul-mariano)]" : ""}`}
    >
      <CardContent className="space-y-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {!editing && (
              <span
                title="Arraste para reordenar"
                className="cursor-grab text-[var(--color-tinta-suave)] active:cursor-grabbing"
              >
                <DotsSixVerticalIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5"
                />
              </span>
            )}
            {item.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.imageUrl}
                alt=""
                aria-hidden="true"
                className="size-10 shrink-0 rounded-[var(--radius-field)] object-cover"
              />
            ) : item.icon ? (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-field)] bg-[var(--color-pedra)] text-[var(--color-azul-mariano)]">
                <LinkIcon name={item.icon} className="size-5" />
              </span>
            ) : null}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">#{index + 1}</Badge>
                <span className="font-semibold text-[var(--color-azul-profundo)]">
                  {item.label}
                </span>
                {item.imageUrl && item.imageLayout === "banner" && (
                  <Badge variant="secondary">Imagem acima</Badge>
                )}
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

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={index === 0}
              aria-label={`Mover ${item.label} para cima`}
              onClick={() => onMove(-1)}
            >
              <ArrowUpIcon
                aria-hidden="true"
                weight="light"
                className="size-4"
              />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={index === total - 1}
              aria-label={`Mover ${item.label} para baixo`}
              onClick={() => onMove(1)}
            >
              <ArrowDownIcon
                aria-hidden="true"
                weight="light"
                className="size-4"
              />
            </Button>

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
              <Button type="submit" size="sm" variant="outline">
                {item.active ? "Arquivar" : "Restaurar"}
              </Button>
            </form>

            {isAdmin && (
              <ConfirmDeleteDialog
                action={deleteAction}
                hiddenFields={{ id: item.id }}
                entityLabel="botão do linktree"
                itemLabel={item.label}
              />
            )}
          </div>
        </div>

        {!editing && state.ok && <FormFeedback state={state} />}

        {editing && (
          <form
            action={formAction}
            className="grid gap-4 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-2"
          >
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="order" value={index} />
            <input
              type="hidden"
              name="active"
              value={item.active ? "true" : "false"}
            />

            <div className="sm:col-span-2">
              <FormFeedback state={state} />
            </div>

            <div className="sm:col-span-2">
              <LinkCardPreview
                label={label}
                url={url}
                icon={icon}
                imageUrl={imageUrl}
                imageLayout={imageLayout}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-link-label-${item.id}`}>Rótulo</Label>
              <Input
                id={`edit-link-label-${item.id}`}
                name="label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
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
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-link-icon-${item.id}`}>
                Ícone (Phosphor)
              </Label>
              <IconPicker
                id={`edit-link-icon-${item.id}`}
                name="icon"
                value={icon}
                onValueChange={setIcon}
              />
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                id={`edit-link-image-${item.id}`}
                name="imageUrl"
                label="Imagem de preview (opcional)"
                folder="links"
                value={imageUrl}
                onValueChange={setImageUrl}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-link-layout-${item.id}`}>
                Posição da imagem no botão
              </Label>
              <FormSelect
                id={`edit-link-layout-${item.id}`}
                name="imageLayout"
                value={imageLayout}
                onValueChange={(v) => setImageLayout(v as LinkImageLayout)}
                options={IMAGE_LAYOUT_OPTIONS}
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
  isAdmin,
  createAction,
  updateAction,
  reorderAction,
  toggleActiveAction,
  deleteAction,
}: LinksManagerProps) {
  const [orderedItems, setOptimisticItems] = React.useOptimistic(
    items,
    (_current: readonly LinkItemDto[], next: readonly LinkItemDto[]) => next,
  );
  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [label, setLabel] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [icon, setIcon] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [imageLayout, setImageLayout] = React.useState<LinkImageLayout>("icon");
  const [order, setOrder] = React.useState(String(items.length));
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");

  const [createState, createFormAction, createPending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await createAction(prev, formData);
      if (res.ok) {
        toast.success(res.ok, { id: `ok:${res.submittedAt ?? ""}:${res.ok}` });
        setLabel("");
        setUrl("");
        setIcon("");
        setImageUrl("");
        setImageLayout("icon");
        setOrder(String(items.length + 1));
        setStartDate("");
        setEndDate("");
        setCreateOpen(false);
      }
      return res;
    },
    INITIAL_FORM_STATE,
  );

  function persistOrder(nextList: readonly LinkItemDto[]) {
    React.startTransition(async () => {
      setOptimisticItems(nextList);
      const res = await reorderAction(nextList.map((item) => item.id));
      if (res.error) {
        toast.error(res.error);
      } else if (res.ok) {
        toast.success(res.ok);
      }
    });
  }

  function handleDrop(targetId: string) {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const next = [...orderedItems];
    const fromIdx = next.findIndex((i) => i.id === draggedId);
    const toIdx = next.findIndex((i) => i.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = next.splice(fromIdx, 1);
    if (!moved) return;
    next.splice(toIdx, 0, moved);
    setDraggedId(null);
    setDragOverId(null);
    void persistOrder(next);
  }

  function handleMove(index: number, direction: -1 | 1) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= orderedItems.length) return;
    const next = [...orderedItems];
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(targetIdx, 0, moved);
    void persistOrder(next);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">
            Botões cadastrados ({orderedItems.length})
          </h2>
          {orderedItems.length > 1 && (
            <p className="text-sm text-[var(--color-tinta-suave)]">
              Arraste os cartões ou use as setas para alterar a ordem de
              exibição em <code>/links</code>.
            </p>
          )}
        </div>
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

            <div className="sm:col-span-2">
              <LinkCardPreview
                label={label}
                url={url}
                icon={icon}
                imageUrl={imageUrl}
                imageLayout={imageLayout}
              />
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

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="link-icon">Ícone (Phosphor)</Label>
              <IconPicker
                id="link-icon"
                name="icon"
                value={icon}
                onValueChange={setIcon}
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
              <Label htmlFor="link-layout">Posição da imagem</Label>
              <FormSelect
                id="link-layout"
                name="imageLayout"
                value={imageLayout}
                onValueChange={(v) => setImageLayout(v as LinkImageLayout)}
                options={IMAGE_LAYOUT_OPTIONS}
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
        {orderedItems.map((item, idx) => (
          <EditLinkRow
            key={item.id}
            item={item}
            index={idx}
            total={orderedItems.length}
            isDragging={draggedId === item.id}
            isDragOver={dragOverId === item.id && draggedId !== item.id}
            onDragStart={() => setDraggedId(item.id)}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragOverId !== item.id) setDragOverId(item.id);
            }}
            onDrop={() => handleDrop(item.id)}
            onDragEnd={() => {
              setDraggedId(null);
              setDragOverId(null);
            }}
            onMove={(dir) => handleMove(idx, dir)}
            isAdmin={isAdmin}
            updateAction={updateAction}
            toggleActiveAction={toggleActiveAction}
            deleteAction={deleteAction}
          />
        ))}
      </div>
    </div>
  );
}
