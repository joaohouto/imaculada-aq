import { redirect } from "next/navigation";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelPastorals } from "@/server/services/pastoral-service";
import { listUsers } from "@/server/services/user-service";
import { UsersManager } from "@/ui/users/users-manager";
import {
  deactivateUserAction,
  deleteUserAction,
  inviteUserAction,
  reactivateUserAction,
  updateUserAccessAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelUsersPage() {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }
  if (!can(actor, "read", { type: "user" })) {
    redirect("/painel/proibido");
  }

  const [users, pastorals] = await Promise.all([
    listUsers(actor),
    listPanelPastorals(actor),
  ]);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Usuários e acessos</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre os e-mails Google autorizados a entrar no painel. Ao
          desativar uma conta, o acesso é bloqueado imediatamente.
        </p>
      </div>

      <UsersManager
        actorId={actor.id}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          ...(u.avatarUrl ? { avatarUrl: u.avatarUrl } : {}),
          role: u.role,
          status: u.status,
          pastoralIds: u.pastoralIds,
        }))}
        pastorals={pastorals
          .filter((p) => p.active)
          .map((p) => ({ id: p.id, name: p.name }))}
        inviteAction={inviteUserAction}
        updateAction={updateUserAccessAction}
        deactivateAction={deactivateUserAction}
        reactivateAction={reactivateUserAction}
        deleteAction={deleteUserAction}
      />
    </section>
  );
}
