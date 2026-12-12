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
import { extractCoordinatesFromGoogleMapsUrl } from "@/domain/validation/google-maps";
import type { CommunityDto } from "@/server/schemas/community.schema";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import { CreateDialog } from "@/ui/forms/create-dialog";
import {
  FormFeedback,
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { ToastActionForm } from "@/ui/forms/toast-action-form";

type ServerFormAction = (
  prevState: FormActionState,
  formData: FormData,
) => Promise<FormActionState>;

interface CommunitiesManagerProps {
  readonly communities: readonly CommunityDto[];
  readonly isAdmin: boolean;
  readonly createAction: ServerFormAction;
  readonly updateAction: ServerFormAction;
  readonly archiveAction: ServerFormAction;
  readonly restoreAction: ServerFormAction;
  readonly deleteAction: ServerFormAction;
}

function CommunityFormFields({
  prefix,
  initial,
  pending,
  submitLabel,
  state,
}: {
  readonly prefix: string;
  readonly initial?: CommunityDto;
  readonly pending: boolean;
  readonly submitLabel: string;
  readonly state: FormActionState;
}) {
  const [mapsUrl, setMapsUrl] = React.useState("");
  const [geoLat, setGeoLat] = React.useState(
    initial?.geo?.lat !== undefined ? String(initial.geo.lat) : "",
  );
  const [geoLng, setGeoLng] = React.useState(
    initial?.geo?.lng !== undefined ? String(initial.geo.lng) : "",
  );
  const [mapsFeedback, setMapsFeedback] = React.useState<string | null>(null);

  function handleMapsUrlChange(value: string) {
    setMapsUrl(value);
    if (!value.trim()) {
      setMapsFeedback(null);
      return;
    }
    const coords = extractCoordinatesFromGoogleMapsUrl(value);
    if (coords) {
      setGeoLat(String(coords.lat));
      setGeoLng(String(coords.lng));
      setMapsFeedback(
        `Coordenadas extraídas: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`,
      );
    } else {
      setMapsFeedback(
        "Não foi possível extrair coordenadas deste link. Cole a URL completa do Google Maps ou preencha manualmente.",
      );
    }
  }

  return (
    <>
      {initial && (
        <>
          <input type="hidden" name="id" value={initial.id} />
          <input
            type="hidden"
            name="active"
            value={initial.active ? "true" : "false"}
          />
        </>
      )}

      <div className="sm:col-span-2">
        <FormFeedback state={state} />
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${prefix}-name`}>Nome</Label>
        <Input
          id={`${prefix}-name`}
          name="name"
          required
          defaultValue={initial?.name ?? ""}
          placeholder="Ex.: Comunidade São José"
          className="min-h-11 bg-[var(--color-branco)]"
        />
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${prefix}-address`}>Endereço</Label>
        <Input
          id={`${prefix}-address`}
          name="address"
          defaultValue={initial?.address ?? ""}
          placeholder="Rua, número, bairro — Aquidauana-MS"
          className="min-h-11 bg-[var(--color-branco)]"
        />
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${prefix}-maps`}>
          Link do Google Maps (opcional — preenche latitude e longitude)
        </Label>
        <Input
          id={`${prefix}-maps`}
          name="mapsUrl"
          type="url"
          value={mapsUrl}
          onChange={(e) => handleMapsUrlChange(e.target.value)}
          placeholder="https://www.google.com/maps/@-20.4712,-55.7871,17z"
          className="min-h-11 bg-[var(--color-branco)]"
        />
        {mapsFeedback && (
          <p className="text-xs text-[var(--color-tinta-suave)]">
            {mapsFeedback}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${prefix}-lat`}>Latitude (opcional)</Label>
        <Input
          id={`${prefix}-lat`}
          name="geoLat"
          type="number"
          step="any"
          value={geoLat}
          onChange={(e) => setGeoLat(e.target.value)}
          className="min-h-11 bg-[var(--color-branco)]"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${prefix}-lng`}>Longitude (opcional)</Label>
        <Input
          id={`${prefix}-lng`}
          name="geoLng"
          type="number"
          step="any"
          value={geoLng}
          onChange={(e) => setGeoLng(e.target.value)}
          className="min-h-11 bg-[var(--color-branco)]"
        />
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${prefix}-phone`}>Telefone (opcional)</Label>
        <Input
          id={`${prefix}-phone`}
          name="phone"
          defaultValue={initial?.phone ?? ""}
          placeholder="Ex.: (67) 3241-0000"
          className="min-h-11 bg-[var(--color-branco)]"
        />
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${prefix}-notes`}>Observações (opcional)</Label>
        <Textarea
          id={`${prefix}-notes`}
          name="notes"
          rows={3}
          defaultValue={initial?.notes ?? ""}
          placeholder="Informações úteis sobre acesso, referência ou horários especiais."
          className="bg-[var(--color-branco)]"
        />
      </div>

      <div className="sm:col-span-2">
        <ImageUploadField
          id={`${prefix}-photo`}
          name="photoUrl"
          folder="institutional"
          label="Foto da comunidade (opcional)"
          defaultValue={initial?.photoUrl ?? ""}
        />
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : submitLabel}
        </Button>
      </div>
    </>
  );
}

function EditCommunityDialog({
  community,
  updateAction,
}: {
  readonly community: CommunityDto;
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
          <DialogTitle>Editar comunidade</DialogTitle>
          <DialogDescription>
            Atualize o endereço, coordenadas, telefone, observações ou foto de{" "}
            {community.name}.
          </DialogDescription>
        </DialogHeader>
        <form
          key={`${community.id}-${open}`}
          action={formAction}
          className="grid gap-4 sm:grid-cols-2"
        >
          <CommunityFormFields
            prefix={`edit-comm-${community.id}`}
            initial={community}
            pending={pending}
            submitLabel="Salvar alterações"
            state={state}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CommunitiesManager({
  communities,
  isAdmin,
  createAction,
  updateAction,
  archiveAction,
  restoreAction,
  deleteAction,
}: CommunitiesManagerProps) {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [showArchived, setShowArchived] = React.useState(false);
  const [createState, createFormAction, createPending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await createAction(prev, formData);
      if (res.ok) {
        setCreateOpen(false);
      }
      return res;
    },
    INITIAL_FORM_STATE,
  );

  const archivedCount = communities.filter((c) => !c.active).length;
  const visibleCommunities = showArchived
    ? communities
    : communities.filter((c) => c.active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">
            Comunidades cadastradas ({visibleCommunities.length})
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
          triggerLabel="Nova comunidade"
          title="Cadastrar comunidade"
          description="Adicione uma capela urbana ou rural da paróquia."
          open={createOpen}
          onOpenChange={setCreateOpen}
        >
          <form
            key={String(createOpen)}
            action={createFormAction}
            className="grid gap-4 sm:grid-cols-2"
          >
            <CommunityFormFields
              prefix="comm"
              pending={createPending}
              submitLabel="Salvar comunidade"
              state={createState}
            />
          </form>
        </CreateDialog>
      </div>

      <div className="space-y-3">
        {visibleCommunities.map((c) => (
          <Card key={c.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-[var(--color-azul-profundo)]">
                    {c.name}
                  </p>
                  {!c.active && <Badge variant="destructive">Arquivada</Badge>}
                </div>
                <p className="text-sm text-[var(--color-tinta-suave)]">
                  {c.address || "Endereço a confirmar"}
                  {c.phone ? ` · ${c.phone}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <EditCommunityDialog
                  community={c}
                  updateAction={updateAction}
                />

                {c.active ? (
                  <ToastActionForm action={archiveAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <Button type="submit" variant="outline" size="sm">
                      Arquivar
                    </Button>
                  </ToastActionForm>
                ) : (
                  <ToastActionForm action={restoreAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <Button type="submit" variant="outline" size="sm">
                      Restaurar
                    </Button>
                  </ToastActionForm>
                )}

                {isAdmin && (
                  <ConfirmDeleteDialog
                    action={deleteAction}
                    hiddenFields={{ id: c.id }}
                    entityLabel="comunidade"
                    itemLabel={c.name}
                  />
                )}

                {c.active && (
                  <Link
                    href={`/comunidades/${c.slug}`}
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
