import { redirect } from "next/navigation";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelLinkItems } from "@/server/services/banner-link-service";
import { LinksManager } from "@/ui/links/links-manager";
import {
  createLinkItemAction,
  deleteLinkItemAction,
  reorderLinkItemsAction,
  toggleLinkItemActiveAction,
  updateLinkItemAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelLinksPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "link_item" })) redirect("/painel/proibido");

  const items = await listPanelLinkItems(actor);
  const isAdmin = can(actor, "delete", { type: "link_item" });

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Linktree (/links)</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Gerencie os botões exibidos na página <code>/links</code>, usada na
          bio do Instagram da paróquia.
        </p>
      </div>

      <LinksManager
        items={items}
        isAdmin={isAdmin}
        createAction={createLinkItemAction}
        updateAction={updateLinkItemAction}
        reorderAction={reorderLinkItemsAction}
        toggleActiveAction={toggleLinkItemActiveAction}
        deleteAction={deleteLinkItemAction}
      />
    </section>
  );
}
