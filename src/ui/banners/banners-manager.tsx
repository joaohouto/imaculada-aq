"use client";

import * as React from "react";
import { PencilSimpleIcon, XIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BANNER_TONES } from "@/domain/enums";
import type { BannerDto } from "@/server/schemas/banner-link.schema";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { DatePicker } from "@/ui/forms/date-picker";
import {
  FormFeedback,
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";
import { FormSelect } from "@/ui/forms/form-select";

const TONE_LABELS = {
  info: "Informativo (azul)",
  alert: "Urgente / Alerta (vermelho)",
} as const;

interface BannersManagerProps {
  readonly banners: readonly BannerDto[];
  readonly defaultDate: string;
  readonly isAdmin: boolean;
  readonly createAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly updateAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly toggleActiveAction: (formData: FormData) => Promise<void>;
  readonly deleteAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
}

function EditBannerRow({
  banner,
  isAdmin,
  updateAction,
  toggleActiveAction,
  deleteAction,
}: {
  readonly banner: BannerDto;
  readonly isAdmin: boolean;
  readonly updateAction: BannersManagerProps["updateAction"];
  readonly toggleActiveAction: BannersManagerProps["toggleActiveAction"];
  readonly deleteAction: BannersManagerProps["deleteAction"];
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
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={banner.tone === "alert" ? "destructive" : "secondary"}
              >
                {banner.tone === "alert" ? "Alerta" : "Informativo"}
              </Badge>
              {!banner.active && <Badge variant="outline">Arquivado</Badge>}
            </div>
            <p className="font-semibold text-[var(--color-azul-profundo)]">
              {banner.text}
            </p>
            <p className="text-sm text-[var(--color-tinta-suave)]">
              Período: {banner.startDate} a {banner.endDate}
              {banner.href ? ` · Link: ${banner.href}` : ""}
            </p>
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
              <input type="hidden" name="id" value={banner.id} />
              <input
                type="hidden"
                name="active"
                value={banner.active ? "false" : "true"}
              />
              <Button type="submit" size="sm" variant="outline">
                {banner.active ? "Arquivar" : "Restaurar"}
              </Button>
            </form>

            {isAdmin && (
              <ConfirmDeleteDialog
                action={deleteAction}
                hiddenFields={{ id: banner.id }}
                entityLabel="faixa de aviso"
                itemLabel={banner.text}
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
            <input type="hidden" name="id" value={banner.id} />
            <input
              type="hidden"
              name="active"
              value={banner.active ? "true" : "false"}
            />

            <div className="sm:col-span-2">
              <FormFeedback state={state} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-banner-text-${banner.id}`}>
                Texto do aviso
              </Label>
              <Input
                id={`edit-banner-text-${banner.id}`}
                name="text"
                required
                defaultValue={banner.text}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-banner-href-${banner.id}`}>
                Link (opcional)
              </Label>
              <Input
                id={`edit-banner-href-${banner.id}`}
                name="href"
                defaultValue={banner.href ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-banner-tone-${banner.id}`}>Tom</Label>
              <FormSelect
                id={`edit-banner-tone-${banner.id}`}
                name="tone"
                defaultValue={banner.tone}
                options={BANNER_TONES.map((t) => ({
                  value: t,
                  label: TONE_LABELS[t],
                }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-banner-start-${banner.id}`}>
                Data inicial
              </Label>
              <DatePicker
                id={`edit-banner-start-${banner.id}`}
                name="startDate"
                required
                defaultValue={banner.startDate}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-banner-end-${banner.id}`}>Data final</Label>
              <DatePicker
                id={`edit-banner-end-${banner.id}`}
                name="endDate"
                required
                defaultValue={banner.endDate}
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

export function BannersManager({
  banners,
  defaultDate,
  isAdmin,
  createAction,
  updateAction,
  toggleActiveAction,
  deleteAction,
}: BannersManagerProps) {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [showArchived, setShowArchived] = React.useState(false);
  const [text, setText] = React.useState("");
  const [href, setHref] = React.useState("");
  const [tone, setTone] = React.useState("info");
  const [startDate, setStartDate] = React.useState(defaultDate);
  const [endDate, setEndDate] = React.useState(defaultDate);
  const [createState, createFormAction, createPending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await createAction(prev, formData);
      if (res.ok) {
        toast.success(res.ok, { id: `ok:${res.submittedAt ?? ""}:${res.ok}` });
        setText("");
        setHref("");
        setTone("info");
        setCreateOpen(false);
      }
      return res;
    },
    INITIAL_FORM_STATE,
  );

  const archivedCount = banners.filter((b) => !b.active).length;
  const visibleBanners = showArchived
    ? banners
    : banners.filter((b) => b.active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">
            Faixas cadastradas ({visibleBanners.length})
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
        <CreateDialog
          triggerLabel="Novo aviso"
          title="Publicar aviso no topo do site"
          description="Ao término da data final, o aviso sai do ar automaticamente."
          open={createOpen}
          onOpenChange={setCreateOpen}
        >
          <form action={createFormAction} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormFeedback state={createState} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="banner-text">Texto do aviso</Label>
              <Input
                id="banner-text"
                name="text"
                required
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ex.: Secretaria sem atendimento nesta sexta-feira."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-href">
                Link opcional (/horarios ou https://...)
              </Label>
              <Input
                id="banner-href"
                name="href"
                value={href}
                onChange={(e) => setHref(e.target.value)}
                placeholder="/horarios"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-tone">Tom</Label>
              <FormSelect
                id="banner-tone"
                name="tone"
                value={tone}
                onValueChange={setTone}
                options={BANNER_TONES.map((t) => ({
                  value: t,
                  label: TONE_LABELS[t],
                }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-start">Data inicial</Label>
              <DatePicker
                id="banner-start"
                name="startDate"
                required
                value={startDate}
                onValueChange={setStartDate}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-end">Data final</Label>
              <DatePicker
                id="banner-end"
                name="endDate"
                required
                value={endDate}
                onValueChange={setEndDate}
              />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={createPending}>
                {createPending ? "Publicando..." : "Publicar aviso"}
              </Button>
            </div>
          </form>
        </CreateDialog>
      </div>

      <div className="space-y-3">
        {visibleBanners.map((banner) => (
          <EditBannerRow
            key={banner.id}
            banner={banner}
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
