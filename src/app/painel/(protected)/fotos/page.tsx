import { redirect } from "next/navigation";
import {
  CameraIcon,
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { can } from "@/domain/permissions/can";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { getSessionUser } from "@/server/auth/session";
import { listPanelAlbums } from "@/server/services/album-service";
import { archiveAlbumAction, createAlbumAction } from "./actions";

export const dynamic = "force-dynamic";

const PROVIDER_LABELS = {
  google_drive: "Google Drive",
  google_photos: "Google Fotos",
  onedrive: "OneDrive",
} as const;

export default async function PanelPhotosPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }

  const canAccess =
    can(actor, "read", { type: "album" }) ||
    (actor.role === "coordinator" && actor.pastoralIds.length > 0);
  if (!canAccess) {
    redirect("/painel/proibido");
  }

  const [albums, params] = await Promise.all([
    listPanelAlbums(actor),
    searchParams,
  ]);
  const today = toParishCivilDate(new Date());

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Álbuns de fotos</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre links para os álbuns da Pascom hospedados no Google Drive,
          Google Fotos ou OneDrive. Cada cartão no site leva direto à pasta.
        </p>
      </div>

      <aside className="flex items-start gap-3 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4 text-sm text-[var(--color-azul-profundo)]">
        <InfoIcon
          aria-hidden="true"
          weight="bold"
          className="mt-0.5 size-5 shrink-0 text-[var(--color-azul-mariano)]"
        />
        <p>
          <strong>Lembrete de compartilhamento:</strong> confira se a pasta está
          compartilhada com &ldquo;qualquer pessoa com o link&rdquo; antes de
          cadastrar.
        </p>
      </aside>

      {params.ok && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
        >
          <CheckCircleIcon
            aria-hidden="true"
            weight="bold"
            className="size-5"
          />
          <span>{params.ok}</span>
        </div>
      )}

      {params.erro && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] px-4 py-3 text-sm font-semibold text-[var(--color-alerta)]"
        >
          <WarningCircleIcon
            aria-hidden="true"
            weight="bold"
            className="size-5"
          />
          <span>{params.erro}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <CameraIcon aria-hidden="true" weight="bold" className="size-5" />
            Cadastrar álbum
          </CardTitle>
          <CardDescription>
            Somente links HTTPS do Google Drive, Google Fotos ou OneDrive são
            aceitos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action={createAlbumAction}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="album-title">Título do álbum</Label>
              <Input
                id="album-title"
                name="title"
                required
                minLength={3}
                placeholder="Ex.: Novena e Festa da Padroeira — 1º Dia"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="album-date">Data da celebração</Label>
              <Input
                id="album-date"
                name="date"
                type="date"
                required
                defaultValue={today}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="album-photographers">
                Fotógrafos (separados por vírgula)
              </Label>
              <Input
                id="album-photographers"
                name="photographers"
                placeholder="Ex.: Pascom"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="album-url">Link do álbum (HTTPS)</Label>
              <Input
                id="album-url"
                name="driveUrl"
                type="url"
                required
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
                placeholder="Ex.: novena, missa, matriz"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold">
                <input
                  id="album-minors"
                  type="checkbox"
                  name="containsMinors"
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                Contém fotos com crianças ou adolescentes (exibe aviso de uso de
                imagem)
              </label>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit">Cadastrar álbum</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Álbuns cadastrados ({albums.length})
        </h2>

        <div className="space-y-3">
          {albums.map((album) => (
            <Card key={album.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {album.title}
                    </span>
                    <Badge variant="secondary">
                      {PROVIDER_LABELS[album.provider]}
                    </Badge>
                    <Badge variant="outline">{album.date}</Badge>
                    {album.status === "archived" && (
                      <Badge variant="destructive">Arquivado</Badge>
                    )}
                  </div>
                  <p className="text-sm text-[var(--color-tinta-suave)]">
                    {album.driveUrl}
                  </p>
                </div>

                {album.status !== "archived" && (
                  <form action={archiveAlbumAction}>
                    <input type="hidden" name="albumId" value={album.id} />
                    <Button type="submit" variant="destructive" size="sm">
                      Arquivar
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
