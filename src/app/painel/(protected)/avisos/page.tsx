import { redirect } from "next/navigation";
import { can } from "@/domain/permissions/can";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { getSessionUser } from "@/server/auth/session";
import { listPanelBanners } from "@/server/services/banner-link-service";
import { BannersManager } from "@/ui/banners/banners-manager";
import {
  createBannerAction,
  toggleBannerActiveAction,
  updateBannerAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelBannersPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "banner" })) redirect("/painel/proibido");

  const banners = await listPanelBanners(actor);
  const today = toParishCivilDate(new Date());

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Avisos no topo do site</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Publique comunicados urgentes ou informativos com período definido. Ao
          término da data final, o aviso sai do ar automaticamente.
        </p>
      </div>

      <BannersManager
        banners={banners}
        defaultDate={today}
        createAction={createBannerAction}
        updateAction={updateBannerAction}
        toggleActiveAction={toggleBannerActiveAction}
      />
    </section>
  );
}
