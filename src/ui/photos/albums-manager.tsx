"use client";

import * as React from "react";
import { PencilSimpleIcon, XIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AlbumProvider } from "@/domain/drive-url/validate-album-url";
import type { AlbumDto } from "@/server/schemas/album.schema";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { DatePicker } from "@/ui/forms/date-picker";
import {
  FormFeedback,
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";
import { ToastActionForm } from "@/ui/forms/toast-action-form";

const PROVIDER_LABELS: Record<AlbumProvider, string> = {
  google_drive: "Google Drive",
  google_photos: "Google Fotos",
  onedrive: "OneDrive",
};

function formatBrDate(civilDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(civilDate);
  if (!match) return civilDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

type ServerFormAction = (
  prevState: FormActionState,
  formData: FormData,
) => Promise<FormActionState>;

interface AlbumsManagerProps {
  readonly albums: readonly AlbumDto[];
  readonly defaultDate: string;
  readonly isAdmin: boolean;
  readonly createAction: ServerFormAction;
  readonly updateAction: ServerFormAction;
  readonly archiveAction: ServerFormAction;
  readonly restoreAction: ServerFormAction;
  readonly deleteAction: ServerFormAction;
}

function EditAlbumRow({
  album,
  isAdmin,
  updateAction,
  archiveAction,
  restoreAction,
  deleteAction,
}: {
  readonly album: AlbumDto;
  readonly isAdmin: boolean;
  readonly updateAction: ServerFormAction;
  readonly archiveAction: ServerFormAction;
  readonly restoreAction: ServerFormAction;
  readonly deleteAction: ServerFormAction;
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
              <span className="font-semibold text-[var(--color-azul-profundo)]">
                {album.title}
              </span>
              <Badge variant="secondary">
                {PROVIDER_LABELS[album.provider]}
              </Badge>
              {album.status === "archived" && (
                <Badge variant="destructive">Arquivado</Badge>
              )}
            </div>
            <p className="text-sm text-[var(--color-tinta-suave)]">
              {formatBrDate(album.date)} · {album.driveUrl}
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
                  <XIcon
                    aria-hidden="true"
                    weight="regular"
                    className="size-4"
                  />
                  Cancelar
                </>
              ) : (
                <>
                  <PencilSimpleIcon
                    aria-hidden="true"
                    weight="regular"
                    className="size-4"
                  />
                  Editar
                </>
              )}
            </Button>

            {album.status === "archived" ? (
              <ToastActionForm action={restoreAction}>
                <input type="hidden" name="albumId" value={album.id} />
                <Button type="submit" size="sm" variant="outline">
                  Restaurar
                </Button>
              </ToastActionForm>
            ) : (
              <ToastActionForm action={archiveAction}>
                <input type="hidden" name="albumId" value={album.id} />
                <Button type="submit" size="sm" variant="outline">
                  Arquivar
                </Button>
              </ToastActionForm>
            )}

            {isAdmin && (
              <ConfirmDeleteDialog
                action={deleteAction}
                hiddenFields={{ albumId: album.id }}
                entityLabel="álbum"
                itemLabel={album.title}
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
            <input type="hidden" name="id" value={album.id} />
            <input type="hidden" name="status" value={album.status} />

            <div className="sm:col-span-2">
              <FormFeedback state={state} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-album-title-${album.id}`}>
                Título do álbum
              </Label>
              <Input
                id={`edit-album-title-${album.id}`}
                name="title"
                required
                minLength={3}
                defaultValue={album.title}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-album-date-${album.id}`}>
                Data da celebração
              </Label>
              <DatePicker
                id={`edit-album-date-${album.id}`}
                name="date"
                required
                defaultValue={album.date}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-album-photographers-${album.id}`}>
                Fotógrafos (separados por vírgula)
              </Label>
              <Input
                id={`edit-album-photographers-${album.id}`}
                name="photographers"
                defaultValue={album.photographers.join(", ")}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-album-url-${album.id}`}>
                Link do álbum (HTTPS)
              </Label>
              <Input
                id={`edit-album-url-${album.id}`}
                name="driveUrl"
                required
                defaultValue={album.driveUrl}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-album-tags-${album.id}`}>
                Palavras-chave (separadas por vírgula)
              </Label>
              <Input
                id={`edit-album-tags-${album.id}`}
                name="tags"
                defaultValue={album.tags.join(", ")}
                className="min-h-11 bg-[var(--color-branco)]"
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

export function AlbumsManager({
  albums,
  defaultDate,
  isAdmin,
  createAction,
  updateAction,
  archiveAction,
  restoreAction,
  deleteAction,
}: AlbumsManagerProps) {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [showArchived, setShowArchived] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [date, setDate] = React.useState(defaultDate);
  const [photographers, setPhotographers] = React.useState("");
  const [driveUrl, setDriveUrl] = React.useState("");
  const [tags, setTags] = React.useState("");
  const [containsMinors, setContainsMinors] = React.useState(false);
  const [createState, createFormAction, createPending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await createAction(prev, formData);
      if (res.ok) {
        setTitle("");
        setPhotographers("");
        setDriveUrl("");
        setTags("");
        setContainsMinors(false);
        setCreateOpen(false);
      }
      return res;
    },
    INITIAL_FORM_STATE,
  );

  const archivedCount = albums.filter((a) => a.status === "archived").length;
  const visibleAlbums = showArchived
    ? albums
    : albums.filter((a) => a.status !== "archived");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">
            Álbuns cadastrados ({visibleAlbums.length})
          </h2>
          {archivedCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowArchived((prev) => !prev)}
            >
              {showArchived
                ? `Ocultar arquivados (${archivedCount})`
                : `Mostrar arquivados (${archivedCount})`}
            </Button>
          )}
        </div>

        <CreateDialog
          triggerLabel="Novo álbum"
          title="Cadastrar álbum de fotos"
          description="Somente links HTTPS do Google Drive, Google Fotos ou OneDrive são aceitos."
          open={createOpen}
          onOpenChange={setCreateOpen}
        >
          <form action={createFormAction} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormFeedback state={createState} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="album-title">Título do álbum</Label>
              <Input
                id="album-title"
                name="title"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Novena e Festa da Padroeira — 1º Dia"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="album-date">Data da celebração</Label>
              <DatePicker
                id="album-date"
                name="date"
                required
                value={date}
                onValueChange={setDate}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="album-photographers">
                Fotógrafos (separados por vírgula)
              </Label>
              <Input
                id="album-photographers"
                name="photographers"
                value={photographers}
                onChange={(e) => setPhotographers(e.target.value)}
                placeholder="Ex.: Pascom"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="album-url">Link do álbum (HTTPS)</Label>
              <Input
                id="album-url"
                name="driveUrl"
                required
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="album-tags">
                Palavras-chave (separadas por vírgula)
              </Label>
              <Input
                id="album-tags"
                name="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Ex.: novena, missa, matriz"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="flex items-center gap-2 sm:col-span-2">
              <input
                id="album-minors"
                name="containsMinors"
                type="checkbox"
                checked={containsMinors}
                onChange={(e) => setContainsMinors(e.target.checked)}
                className="size-5 accent-[var(--color-azul-mariano)]"
              />
              <Label htmlFor="album-minors">
                Álbum contém fotos com crianças ou adolescentes (registro
                interno)
              </Label>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={createPending}>
                {createPending ? "Cadastrando..." : "Cadastrar álbum"}
              </Button>
            </div>
          </form>
        </CreateDialog>
      </div>

      <div className="space-y-3">
        {visibleAlbums.map((album) => (
          <EditAlbumRow
            key={album.id}
            album={album}
            isAdmin={isAdmin}
            updateAction={updateAction}
            archiveAction={archiveAction}
            restoreAction={restoreAction}
            deleteAction={deleteAction}
          />
        ))}
      </div>
    </div>
  );
}
