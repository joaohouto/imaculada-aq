import { redirect } from "next/navigation";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelCommunities } from "@/server/services/community-service";
import { CommunitiesManager } from "@/ui/communities/communities-manager";
import {
  archiveCommunityAction,
  deleteCommunityAction,
  restoreCommunityAction,
  saveCommunityAction,
  updateCommunityAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelCommunitiesPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "community" })) redirect("/painel/proibido");

  const communities = await listPanelCommunities(actor);
  const isAdmin = can(actor, "delete", { type: "community" });

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Comunidades</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre ou edite a Igreja Matriz e as capelas urbanas e rurais da
          paróquia.
        </p>
      </div>

      <CommunitiesManager
        communities={communities}
        isAdmin={isAdmin}
        createAction={saveCommunityAction}
        updateAction={updateCommunityAction}
        archiveAction={archiveCommunityAction}
        restoreAction={restoreCommunityAction}
        deleteAction={deleteCommunityAction}
      />
    </section>
  );
}
