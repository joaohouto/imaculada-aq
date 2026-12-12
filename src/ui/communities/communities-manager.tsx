"use client";

import * as React from "react";
import Link from "next/link";
import { PencilSimpleIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CommunityDto } from "@/server/schemas/community.schema";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import {
  FormFeedback,
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";

interface CommunitiesManagerProps {
  readonly communities: readonly CommunityDto[];
  readonly createAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly updateAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
}

function EditCommunityRow({
  community,
  updateAction,
}: {
  readonly community: CommunityDto;
  readonly updateAction: CommunitiesManagerProps["updateAction"];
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
      <CardContent className="space-y-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-[var(--color-azul-profundo)]">
              {community.name}
            </p>
            <p className="text-sm text-[var(--color-tinta-suave)]">
              {community.address || "Endereço pendente"}
            </p>
          </div>
          <div className="flex items-center gap-3">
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
            <Link
              href={`/comunidades/${community.slug}`}
              className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              Ver página
            </Link>
          </div>
        </div>

        {!editing && state.ok && <FormFeedback state={state} />}

        {editing && (
          <form
            action={formAction}
            className="grid gap-4 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-2"
          >
            <input type="hidden" name="id" value={community.id} />

            <div className="sm:col-span-2">
              <FormFeedback state={state} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-comm-name-${community.id}`}>Nome</Label>
              <Input
                id={`edit-comm-name-${community.id}`}
                name="name"
                required
                defaultValue={community.name}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-comm-address-${community.id}`}>
                Endereço
              </Label>
              <Input
                id={`edit-comm-address-${community.id}`}
                name="address"
                defaultValue={community.address ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-comm-lat-${community.id}`}>
                Latitude (opcional)
              </Label>
              <Input
                id={`edit-comm-lat-${community.id}`}
                name="geoLat"
                type="number"
                step="any"
                defaultValue={community.geo?.lat ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-comm-lng-${community.id}`}>
                Longitude (opcional)
              </Label>
              <Input
                id={`edit-comm-lng-${community.id}`}
                name="geoLng"
                type="number"
                step="any"
                defaultValue={community.geo?.lng ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                id={`edit-comm-photo-${community.id}`}
                name="photoUrl"
                folder="institutional"
                label="Foto da comunidade (opcional)"
                defaultValue={community.photoUrl ?? ""}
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

export function CommunitiesManager({
  communities,
  createAction,
  updateAction,
}: CommunitiesManagerProps) {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [geoLat, setGeoLat] = React.useState("");
  const [geoLng, setGeoLng] = React.useState("");
  const [createState, createFormAction, createPending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await createAction(prev, formData);
      if (res.ok) {
        setName("");
        setAddress("");
        setGeoLat("");
        setGeoLng("");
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
          Comunidades cadastradas ({communities.length})
        </h2>
        <CreateDialog
          triggerLabel="Nova comunidade"
          title="Cadastrar comunidade"
          description="Adicione uma capela urbana ou rural da paróquia."
          open={createOpen}
          onOpenChange={setCreateOpen}
        >
          <form action={createFormAction} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormFeedback state={createState} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="comm-name">Nome</Label>
              <Input
                id="comm-name"
                name="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Comunidade São José"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="comm-address">Endereço</Label>
              <Input
                id="comm-address"
                name="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rua, número, bairro — Aquidauana-MS"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="comm-lat">Latitude (opcional)</Label>
              <Input
                id="comm-lat"
                name="geoLat"
                type="number"
                step="any"
                value={geoLat}
                onChange={(e) => setGeoLat(e.target.value)}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="comm-lng">Longitude (opcional)</Label>
              <Input
                id="comm-lng"
                name="geoLng"
                type="number"
                step="any"
                value={geoLng}
                onChange={(e) => setGeoLng(e.target.value)}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                id="comm-photo"
                name="photoUrl"
                folder="institutional"
                label="Foto da comunidade (opcional)"
              />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={createPending}>
                {createPending ? "Salvando..." : "Salvar comunidade"}
              </Button>
            </div>
          </form>
        </CreateDialog>
      </div>

      <div className="space-y-3">
        {communities.map((c) => (
          <EditCommunityRow
            key={c.id}
            community={c}
            updateAction={updateAction}
          />
        ))}
      </div>
    </div>
  );
}
