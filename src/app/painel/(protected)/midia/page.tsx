import { redirect } from "next/navigation";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listMediaAssetsWithUploaders } from "@/server/services/media-service";
import { MediaManager } from "@/ui/media/media-manager";
import { deleteMediaAssetAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelMediaPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "media" })) redirect("/painel/proibido");

  const { assets, uploaderNames } = await listMediaAssetsWithUploaders(actor);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">
          Arquivos e mídia ({assets.length})
        </h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Todas as imagens enviadas pelo painel ficam registradas aqui. Ao
          excluir um arquivo, ele é removido tanto do banco quanto do
          Cloudinary.
        </p>
      </div>

      <MediaManager
        assets={assets}
        uploaderNames={uploaderNames}
        deleteAction={deleteMediaAssetAction}
      />
    </section>
  );
}
