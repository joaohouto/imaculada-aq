import { redirect } from "next/navigation";
import { InfoIcon } from "@phosphor-icons/react/dist/ssr";
import { can } from "@/domain/permissions/can";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { getSessionUser } from "@/server/auth/session";
import { listPanelAlbums } from "@/server/services/album-service";
import { AlbumsManager } from "@/ui/photos/albums-manager";
import {
  archiveAlbumAction,
  createAlbumAction,
  deleteAlbumAction,
  restoreAlbumAction,
  updateAlbumAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelPhotosPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");

  const hasAccess =
    can(actor, "read", { type: "album" }) ||
    (actor.role === "coordinator" && actor.pastoralIds.length > 0);
  if (!hasAccess) redirect("/painel/proibido");

  const albums = await listPanelAlbums(actor);
  const today = toParishCivilDate(new Date());
  const isAdmin = can(actor, "delete", { type: "album" });

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Fotos e álbuns</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre ou edite links de álbuns hospedados no Google Drive, Google
          Fotos ou OneDrive.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-pedra)] px-4 py-3 text-sm text-[var(--color-tinta)]">
        <InfoIcon
          aria-hidden="true"
          weight="light"
          className="mt-0.5 size-5 shrink-0 text-[var(--color-azul-mariano)]"
        />
        <span>
          <strong>Lembrete antes de publicar:</strong> confirme que a pasta no
          Google Drive está configurada como{" "}
          <em>&ldquo;Qualquer pessoa com o link pode ver&rdquo;</em>.
        </span>
      </div>

      <AlbumsManager
        albums={albums}
        defaultDate={today}
        isAdmin={isAdmin}
        createAction={createAlbumAction}
        updateAction={updateAlbumAction}
        archiveAction={archiveAlbumAction}
        restoreAction={restoreAlbumAction}
        deleteAction={deleteAlbumAction}
      />
    </section>
  );
}
