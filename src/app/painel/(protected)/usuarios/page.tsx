import { redirect } from "next/navigation";
import {
  CheckCircleIcon,
  UserPlusIcon,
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
import { USER_ROLES, type UserRole, type UserStatus } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listUsers } from "@/server/services/user-service";
import {
  deactivateUserAction,
  inviteUserAction,
  reactivateUserAction,
  updateUserAccessAction,
} from "./actions";

export const dynamic = "force-dynamic";

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  secretary: "Secretaria",
  liturgy: "Liturgia",
  pascom: "Pascom",
  coordinator: "Coordenador",
};

const STATUS_LABELS: Record<UserStatus, string> = {
  invited: "Convidado",
  active: "Ativo",
  disabled: "Desativado",
};

export default async function PanelUsersPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }
  if (!can(actor, "read", { type: "user" })) {
    redirect("/painel/proibido");
  }

  const [users, params] = await Promise.all([listUsers(actor), searchParams]);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Usuários e acessos</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre os e-mails Google autorizados a entrar no painel. Ao
          desativar uma conta, o acesso é bloqueado imediatamente.
        </p>
      </div>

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
            <UserPlusIcon aria-hidden="true" weight="bold" className="size-5" />
            Convidar usuário
          </CardTitle>
          <CardDescription>
            Informe o e-mail da conta Google que a pessoa usará para entrar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={inviteUserAction} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="invite-name">Nome</Label>
              <Input
                id="invite-name"
                name="name"
                required
                minLength={2}
                placeholder="Ex.: Maria da Secretaria"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="invite-email">E-mail Google</Label>
              <Input
                id="invite-email"
                name="email"
                type="email"
                required
                placeholder="pessoa@gmail.com"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="invite-role">Papel</Label>
              <select
                id="invite-role"
                name="role"
                defaultValue="secretary"
                className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
              >
                {USER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="invite-pastorals">
                IDs das pastorais (opcional, separados por vírgula)
              </Label>
              <Input
                id="invite-pastorals"
                name="pastoralIds"
                placeholder="Usado para coordenadores"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit">Convidar usuário</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Equipe cadastrada ({users.length})
        </h2>

        <div className="space-y-4">
          {users.map((item) => {
            const isSelf = item.id === actor.id;
            return (
              <Card key={item.id}>
                <CardContent className="space-y-4 pt-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-lg font-semibold text-[var(--color-azul-profundo)]">
                          {item.name}
                        </span>
                        <Badge variant="secondary">
                          {ROLE_LABELS[item.role]}
                        </Badge>
                        <Badge
                          variant={
                            item.status === "disabled"
                              ? "destructive"
                              : "outline"
                          }
                        >
                          {STATUS_LABELS[item.status]}
                        </Badge>
                      </div>
                      <p className="text-sm text-[var(--color-tinta-suave)]">
                        {item.email}
                      </p>
                    </div>

                    {!isSelf && (
                      <div>
                        {item.status === "disabled" ? (
                          <form action={reactivateUserAction}>
                            <input
                              type="hidden"
                              name="userId"
                              value={item.id}
                            />
                            <Button type="submit" variant="outline" size="sm">
                              Reativar usuário
                            </Button>
                          </form>
                        ) : (
                          <form action={deactivateUserAction}>
                            <input
                              type="hidden"
                              name="userId"
                              value={item.id}
                            />
                            <Button
                              type="submit"
                              variant="destructive"
                              size="sm"
                            >
                              Desativar usuário
                            </Button>
                          </form>
                        )}
                      </div>
                    )}
                  </div>

                  {!isSelf && (
                    <form
                      action={updateUserAccessAction}
                      className="grid items-end gap-3 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-12"
                    >
                      <input type="hidden" name="userId" value={item.id} />

                      <div className="space-y-1 sm:col-span-4">
                        <Label htmlFor={`role-${item.id}`}>Papel</Label>
                        <select
                          id={`role-${item.id}`}
                          name="role"
                          defaultValue={item.role}
                          className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
                        >
                          {USER_ROLES.map((role) => (
                            <option key={role} value={role}>
                              {ROLE_LABELS[role]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1 sm:col-span-5">
                        <Label htmlFor={`pastorals-${item.id}`}>
                          IDs das pastorais
                        </Label>
                        <Input
                          id={`pastorals-${item.id}`}
                          name="pastoralIds"
                          defaultValue={item.pastoralIds.join(", ")}
                          className="min-h-11 bg-[var(--color-branco)]"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <Button type="submit" variant="secondary" size="sm">
                          Salvar papel
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
