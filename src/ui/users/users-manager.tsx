"use client";

import * as React from "react";
import { WarningCircleIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { USER_ROLES, type UserRole, type UserStatus } from "@/domain/enums";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import { CreateDialog } from "@/ui/forms/create-dialog";
import type { FormActionState } from "@/ui/forms/form-feedback";
import { FormSelect } from "@/ui/forms/form-select";
import { ToastActionForm } from "@/ui/forms/toast-action-form";
import { UserAvatar } from "@/ui/user-avatar";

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

export interface UserListItem {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly avatarUrl?: string;
  readonly role: UserRole;
  readonly status: UserStatus;
  readonly pastoralIds: readonly string[];
}

export interface PastoralOption {
  readonly id: string;
  readonly name: string;
}

type ServerFormAction = (
  prevState: FormActionState,
  formData: FormData,
) => Promise<FormActionState>;

export interface UsersManagerProps {
  readonly actorId: string;
  readonly users: readonly UserListItem[];
  readonly pastorals: readonly PastoralOption[];
  readonly inviteAction: ServerFormAction;
  readonly updateAction: ServerFormAction;
  readonly deactivateAction: ServerFormAction;
  readonly reactivateAction: ServerFormAction;
  readonly deleteAction: ServerFormAction;
}

function PastoralCheckboxes({
  pastorals,
  selectedIds,
  prefix,
}: {
  readonly pastorals: readonly PastoralOption[];
  readonly selectedIds: readonly string[];
  readonly prefix: string;
}) {
  if (pastorals.length === 0) {
    return (
      <p className="text-xs text-[var(--color-tinta-suave)]">
        Nenhuma pastoral cadastrada. Cadastre em Pastorais antes de vincular.
      </p>
    );
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-[var(--color-azul-profundo)]">
        Pastorais vinculadas
      </legend>
      <div className="grid max-h-48 gap-2 overflow-y-auto rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-3 sm:grid-cols-2">
        {pastorals.map((pastoral) => {
          const checked = selectedIds.includes(pastoral.id);
          return (
            <label
              key={pastoral.id}
              htmlFor={`${prefix}-pastoral-${pastoral.id}`}
              className="flex min-h-9 cursor-pointer items-center gap-2 text-sm text-[var(--color-tinta)]"
            >
              <input
                id={`${prefix}-pastoral-${pastoral.id}`}
                type="checkbox"
                name="pastoralIds"
                value={pastoral.id}
                defaultChecked={checked}
                className="size-4 accent-[var(--color-azul-mariano)]"
              />
              <span>{pastoral.name}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function InviteUserForm({
  pastorals,
  inviteAction,
}: {
  readonly pastorals: readonly PastoralOption[];
  readonly inviteAction: ServerFormAction;
}) {
  const [role, setRole] = React.useState<string>("secretary");

  return (
    <ToastActionForm
      action={inviteAction}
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

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="invite-role">Papel</Label>
        <FormSelect
          id="invite-role"
          name="role"
          value={role}
          onValueChange={setRole}
          options={USER_ROLES.map((r) => ({
            value: r,
            label: ROLE_LABELS[r],
          }))}
        />
      </div>

      {role === "coordinator" && (
        <div className="sm:col-span-2">
          <PastoralCheckboxes
            pastorals={pastorals}
            selectedIds={[]}
            prefix="invite"
          />
        </div>
      )}

      <div className="sm:col-span-2">
        <Button type="submit">Convidar usuário</Button>
      </div>
    </ToastActionForm>
  );
}

function UserAccessEditForm({
  item,
  pastorals,
  updateAction,
}: {
  readonly item: UserListItem;
  readonly pastorals: readonly PastoralOption[];
  readonly updateAction: ServerFormAction;
}) {
  const [role, setRole] = React.useState<string>(item.role);

  return (
    <ToastActionForm
      action={updateAction}
      className="space-y-3 border-t border-[var(--color-borda)] pt-4"
    >
      <input type="hidden" name="userId" value={item.id} />

      <div className="grid items-end gap-3 sm:grid-cols-12">
        <div className="space-y-1 sm:col-span-6">
          <Label htmlFor={`role-${item.id}`}>Papel</Label>
          <FormSelect
            id={`role-${item.id}`}
            name="role"
            value={role}
            onValueChange={setRole}
            options={USER_ROLES.map((r) => ({
              value: r,
              label: ROLE_LABELS[r],
            }))}
          />
        </div>

        <div className="sm:col-span-6 sm:text-right">
          <Button type="submit" variant="secondary" size="sm">
            Salvar alterações
          </Button>
        </div>
      </div>

      {role === "coordinator" && (
        <PastoralCheckboxes
          pastorals={pastorals}
          selectedIds={item.pastoralIds}
          prefix={`edit-${item.id}`}
        />
      )}
    </ToastActionForm>
  );
}

export function UsersManager({
  actorId,
  users,
  pastorals,
  inviteAction,
  updateAction,
  deactivateAction,
  reactivateAction,
  deleteAction,
}: UsersManagerProps) {
  const [showDisabled, setShowDisabled] = React.useState(true);
  const pastoralNameById = React.useMemo(
    () => new Map(pastorals.map((p) => [p.id, p.name])),
    [pastorals],
  );

  const activeAdminsCount = users.filter(
    (u) => u.role === "admin" && u.status === "active",
  ).length;
  const disabledCount = users.filter((u) => u.status === "disabled").length;
  const visibleUsers = showDisabled
    ? users
    : users.filter((u) => u.status !== "disabled");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">
            Equipe cadastrada ({visibleUsers.length})
          </h2>
          {disabledCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowDisabled((prev) => !prev)}
            >
              {showDisabled
                ? `Ocultar desativados (${disabledCount})`
                : `Mostrar desativados (${disabledCount})`}
            </Button>
          )}
        </div>

        <CreateDialog
          triggerLabel="Convidar pessoa"
          title="Convidar usuário"
          description="Informe o e-mail da conta Google que a pessoa usará para entrar."
        >
          <InviteUserForm pastorals={pastorals} inviteAction={inviteAction} />
        </CreateDialog>
      </div>

      <div className="space-y-4">
        {visibleUsers.map((item) => {
          const isSelf = item.id === actorId;
          const isLastActiveAdmin =
            item.role === "admin" &&
            item.status === "active" &&
            activeAdminsCount <= 1;
          const linkedPastoralNames = item.pastoralIds
            .map((id) => pastoralNameById.get(id))
            .filter((name): name is string => Boolean(name));
          const coordinatorWithoutPastoral =
            item.role === "coordinator" && item.pastoralIds.length === 0;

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
                        {isSelf && <Badge variant="outline">Você</Badge>}
                      </div>
                      <p className="text-sm text-[var(--color-tinta-suave)]">
                        {item.email}
                      </p>
                      {item.role === "coordinator" &&
                        linkedPastoralNames.length > 0 && (
                          <p className="text-xs text-[var(--color-tinta-suave)]">
                            Pastorais: {linkedPastoralNames.join(", ")}
                          </p>
                        )}
                    </div>
                  </div>

                  {!isSelf && (
                    <div className="flex flex-wrap items-center gap-2">
                      {item.status === "disabled" ? (
                        <ToastActionForm action={reactivateAction}>
                          <input type="hidden" name="userId" value={item.id} />
                          <Button type="submit" variant="outline" size="sm">
                            Reativar usuário
                          </Button>
                        </ToastActionForm>
                      ) : (
                        <ToastActionForm action={deactivateAction}>
                          <input type="hidden" name="userId" value={item.id} />
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={isLastActiveAdmin}
                          >
                            Desativar usuário
                          </Button>
                        </ToastActionForm>
                      )}

                      {!isLastActiveAdmin && (
                        <ConfirmDeleteDialog
                          action={deleteAction}
                          hiddenFields={{ userId: item.id }}
                          entityLabel="usuário"
                          itemLabel={`${item.name} (${item.email})`}
                        />
                      )}
                    </div>
                  )}
                </div>

                {coordinatorWithoutPastoral && (
                  <p
                    role="status"
                    className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-dourado)] bg-[var(--color-pedra)] px-3 py-2 text-sm text-[var(--color-azul-profundo)]"
                  >
                    <WarningCircleIcon
                      aria-hidden="true"
                      weight="regular"
                      className="size-4 shrink-0 text-[var(--color-azul-mariano)]"
                    />
                    Este coordenador ainda não está vinculado a nenhuma
                    pastoral. Selecione ao menos uma pastoral abaixo para
                    liberar a edição.
                  </p>
                )}

                {!isSelf && (
                  <UserAccessEditForm
                    key={`${item.id}-${item.role}-${item.pastoralIds.join(",")}`}
                    item={item}
                    pastorals={pastorals}
                    updateAction={updateAction}
                  />
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
