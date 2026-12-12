import { redirect } from "next/navigation";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelPastorals } from "@/server/services/pastoral-service";
import { PastoralsManager } from "@/ui/pastorals/pastorals-manager";
import {
  archivePastoralAction,
  createPastoralAction,
  deletePastoralAction,
  restorePastoralAction,
  updatePastoralAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelPastoralsPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");

  const canAccess =
    can(actor, "read", { type: "pastoral" }) ||
    (actor.role === "coordinator" && actor.pastoralIds.length > 0);
  if (!canAccess) redirect("/painel/proibido");

  const pastorals = await listPanelPastorals(actor);
  const canCreate = can(actor, "create", { type: "pastoral" });
  const canArchive = can(actor, "archive", { type: "pastoral" });
  const isAdmin = can(actor, "delete", { type: "pastoral" });

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">
          Pastorais, movimentos e serviços
        </h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre e edite pastorais, movimentos e serviços. Contatos públicos
          só aparecem no site quando há consentimento explícito (LGPD).
        </p>
      </div>

      <PastoralsManager
        pastorals={pastorals}
        canCreate={canCreate}
        canArchive={canArchive}
        isAdmin={isAdmin}
        createAction={createPastoralAction}
        updateAction={updatePastoralAction}
        archiveAction={archivePastoralAction}
        restoreAction={restorePastoralAction}
        deleteAction={deletePastoralAction}
      />
    </section>
  );
}
