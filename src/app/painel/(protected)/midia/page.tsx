import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listMediaAssetsWithUploaders } from "@/server/services/media-service";
import { MediaManager } from "@/ui/media/media-manager";
import { deleteMediaAssetAction } from "./actions";

export const dynamic = "force-dynamic";

const CLOUDINARY_FREE_PLAN_BYTES = 25 * 1024 * 1024 * 1024; // 25 GB (referência do plano gratuito)

function formatStorage(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default async function PanelMediaPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");

  const hasAccess =
    can(actor, "read", { type: "media" }) || actor.role === "coordinator";
  if (!hasAccess) redirect("/painel/proibido");

  const { assets, uploaderNames, totalBytes } =
    await listMediaAssetsWithUploaders(actor);
  const usagePercent = Math.min(
    100,
    (totalBytes / CLOUDINARY_FREE_PLAN_BYTES) * 100,
  );

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">
          Arquivos e mídia ({assets.length})
        </h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          {actor.role === "coordinator"
            ? "Exibindo apenas as imagens enviadas por você. Imagens em uso em notícias, links ou páginas não podem ser excluídas."
            : "Todas as imagens enviadas pelo painel ficam registradas aqui. Imagens em uso não podem ser excluídas até serem desvinculadas."}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Uso do plano Cloudinary (referência gratuita: 25 GB / 25 créditos)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-[var(--color-tinta-suave)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[var(--color-azul-profundo)]">
                {formatStorage(totalBytes)}
              </strong>{" "}
              armazenados em {assets.length} arquivo(s)
            </span>
            <span className="tabular-nums">
              {usagePercent.toFixed(3)}% da cota de 25 GB
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-pedra)]"
            role="progressbar"
            aria-label="Uso de armazenamento no Cloudinary"
            aria-valuenow={Number(usagePercent.toFixed(2))}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-[var(--color-azul-mariano)]"
              style={{
                width: `${Math.max(usagePercent, totalBytes > 0 ? 1 : 0)}%`,
              }}
            />
          </div>
          <p className="text-xs">
            Fotos de eventos permanecem no Google Drive da Pascom; o Cloudinary
            armazena apenas capas, fotos institucionais e imagens de notícias.
          </p>
        </CardContent>
      </Card>

      <MediaManager
        assets={assets}
        uploaderNames={uploaderNames}
        deleteAction={deleteMediaAssetAction}
      />
    </section>
  );
}
