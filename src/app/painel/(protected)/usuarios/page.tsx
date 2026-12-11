import { redirect } from "next/navigation";
import { UserPlusIcon } from "@phosphor-icons/react/dist/ssr";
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
import { FormSelect } from "@/ui/forms/form-select";
import { ToastActionForm } from "@/ui/forms/toast-action-form";
import { UserAvatar } from "@/ui/user-avatar";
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

export default async function PanelUsersPage() {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }
  if (!can(actor, "read", { type: "user" })) {
    redirect("/painel/proibido");
  }

  const users = await listUsers(actor);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Usuários e acessos</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre os e-mails Google autorizados a entrar no painel. Ao
          desativar uma conta, o acesso é bloqueado imediatamente.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <UserPlusIcon aria-hidden="true" weight="fill" className="size-5" />
            Convidar usuário
          </CardTitle>
          <CardDescription>
            Informe o e-mail da conta Google que a pessoa usará para entrar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ToastActionForm
            action={inviteUserAction}
            resetOnSuccess
            className="grid gap-4 sm:grid-cols-2"
          >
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
              <FormSelect
                id="invite-role"
                name="role"
                defaultValue="secretary"
                options={USER_ROLES.map((role) => ({
                  value: role,
                  label: ROLE_LABELS[role],
                }))}
              />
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
          </ToastActionForm>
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
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={item.name}
                        avatarUrl={item.avatarUrl}
                        size="default"
                      />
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
                    </div>

                    {!isSelf && (
                      <div>
                        {item.status === "disabled" ? (
                          <ToastActionForm action={reactivateUserAction}>
                            <input
                              type="hidden"
                              name="userId"
                              value={item.id}
                            />
                            <Button type="submit" variant="outline" size="sm">
                              Reativar usuário
                            </Button>
                          </ToastActionForm>
                        ) : (
                          <ToastActionForm action={deactivateUserAction}>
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
                          </ToastActionForm>
                        )}
                      </div>
                    )}
                  </div>

                  {!isSelf && (
                    <ToastActionForm
                      action={updateUserAccessAction}
                      className="grid items-end gap-3 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-12"
                    >
                      <input type="hidden" name="userId" value={item.id} />

                      <div className="space-y-1 sm:col-span-4">
                        <Label htmlFor={`role-${item.id}`}>Papel</Label>
                        <FormSelect
                          id={`role-${item.id}`}
                          name="role"
                          defaultValue={item.role}
                          options={USER_ROLES.map((role) => ({
                            value: role,
                            label: ROLE_LABELS[role],
                          }))}
                        />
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
                    </ToastActionForm>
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
