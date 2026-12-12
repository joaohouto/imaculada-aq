import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CLERGY_ROLES, type ClergyRole } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelClergy } from "@/server/services/clergy-service";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { DatePicker } from "@/ui/forms/date-picker";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { ToastActionForm } from "@/ui/forms/toast-action-form";
import { UserAvatar } from "@/ui/user-avatar";
import {
  createClergyAssignmentAction,
  createClergyMemberAction,
  deleteClergyAssignmentAction,
  deleteClergyMemberAction,
  updateClergyMemberAction,
} from "./actions";

export const dynamic = "force-dynamic";

const ROLE_LABELS: Record<ClergyRole, string> = {
  parish_priest: "Pároco",
  parochial_vicar: "Vigário paroquial",
  deacon: "Diácono",
};

export default async function PanelClergyPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "clergy" })) redirect("/painel/proibido");

  const data = await listPanelClergy(actor);
  const clergyById = new Map(data.clergy.map((c) => [c.id, c] as const));
  const isAdmin = can(actor, "delete", { type: "clergy" });

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold">Clero e párocos</h1>
          <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
            O pároco atual exibido no site é derivado automaticamente da
            atribuição sem data de término.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CreateDialog
            triggerLabel="Novo membro"
            title="Cadastrar padre ou diácono"
          >
            <ToastActionForm
              action={createClergyMemberAction}
              resetOnSuccess
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <Label htmlFor="clergy-name">Nome</Label>
                <Input
                  id="clergy-name"
                  name="name"
                  required
                  placeholder="Ex.: Pe. Fulano"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="clergy-cong">Congregação (opcional)</Label>
                <Input
                  id="clergy-cong"
                  name="congregation"
                  placeholder="Ex.: C.Ss.R."
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="clergy-bio">Biografia breve (opcional)</Label>
                <Input
                  id="clergy-bio"
                  name="bio"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>
              <div className="sm:col-span-2">
                <ImageUploadField
                  id="clergy-photo"
                  name="photoPublicId"
                  label="Foto (opcional)"
                  folder="institutional"
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit">Cadastrar membro</Button>
              </div>
            </ToastActionForm>
          </CreateDialog>

          {data.clergy.length > 0 && (
            <CreateDialog
              triggerLabel="Nova atribuição"
              title="Registrar atribuição"
              variant="outline"
            >
              <ToastActionForm
                action={createClergyAssignmentAction}
                resetOnSuccess
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="assign-clergy">Membro</Label>
                  <FormSelect
                    id="assign-clergy"
                    name="clergyId"
                    required
                    defaultValue={data.clergy[0]?.id ?? ""}
                    options={data.clergy.map((c) => ({
                      value: c.id,
                      label: c.name,
                    }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="assign-role">Função</Label>
                  <FormSelect
                    id="assign-role"
                    name="role"
                    defaultValue="parish_priest"
                    options={CLERGY_ROLES.map((r) => ({
                      value: r,
                      label: ROLE_LABELS[r],
                    }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="assign-start">Início</Label>
                  <DatePicker id="assign-start" name="startDate" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="assign-end">
                    Término (vazio = em exercício)
                  </Label>
                  <DatePicker id="assign-end" name="endDate" />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit">Registrar atribuição</Button>
                </div>
              </ToastActionForm>
            </CreateDialog>
          )}
        </div>
      </div>

      {data.clergy.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">
            Membros cadastrados ({data.clergy.length})
          </h2>
          {data.clergy.map((member) => (
            <Card key={member.id}>
              <CardContent className="space-y-4 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      name={member.name}
                      avatarUrl={
                        member.photoPublicId?.startsWith("https://")
                          ? member.photoPublicId
                          : undefined
                      }
                      size="lg"
                    />
                    <div>
                      <p className="text-lg font-semibold text-[var(--color-azul-profundo)]">
                        {member.name}
                      </p>
                      {member.congregation && (
                        <p className="text-sm text-[var(--color-tinta-suave)]">
                          {member.congregation}
                        </p>
                      )}
                    </div>
                  </div>
                  {isAdmin && (
                    <ConfirmDeleteDialog
                      action={deleteClergyMemberAction}
                      hiddenFields={{ clergyId: member.id }}
                      entityLabel="membro do clero"
                      itemLabel={member.name}
                    />
                  )}
                </div>

                <ToastActionForm
                  action={updateClergyMemberAction}
                  className="grid gap-3 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-2"
                >
                  <input type="hidden" name="clergyId" value={member.id} />
                  <div className="space-y-1">
                    <Label htmlFor={`clergy-name-${member.id}`}>Nome</Label>
                    <Input
                      id={`clergy-name-${member.id}`}
                      name="name"
                      required
                      defaultValue={member.name}
                      className="min-h-11 bg-[var(--color-branco)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`clergy-cong-${member.id}`}>
                      Congregação
                    </Label>
                    <Input
                      id={`clergy-cong-${member.id}`}
                      name="congregation"
                      defaultValue={member.congregation ?? ""}
                      className="min-h-11 bg-[var(--color-branco)]"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor={`clergy-bio-${member.id}`}>
                      Biografia breve
                    </Label>
                    <Input
                      id={`clergy-bio-${member.id}`}
                      name="bio"
                      defaultValue={member.bio ?? ""}
                      className="min-h-11 bg-[var(--color-branco)]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <ImageUploadField
                      id={`clergy-photo-${member.id}`}
                      name="photoPublicId"
                      label="Foto"
                      folder="institutional"
                      defaultValue={member.photoPublicId ?? ""}
                    />
                  </div>
                  <div>
                    <Button type="submit" variant="secondary" size="sm">
                      Salvar membro
                    </Button>
                  </div>
                </ToastActionForm>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-2xl font-semibold">
          Atribuições registradas ({data.assignments.length})
        </h2>
        {data.assignments.map((a) => (
          <Card key={a.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-2 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--color-azul-profundo)]">
                  {clergyById.get(a.clergyId)?.name ?? "Membro"}
                </span>
                <Badge variant="secondary">{ROLE_LABELS[a.role]}</Badge>
                {!a.endDate && <Badge variant="default">Em exercício</Badge>}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-[var(--color-tinta-suave)]">
                  {a.startDate} até {a.endDate ?? "atual"}
                </span>
                {isAdmin && (
                  <ConfirmDeleteDialog
                    action={deleteClergyAssignmentAction}
                    hiddenFields={{ assignmentId: a.id }}
                    entityLabel="atribuição do clero"
                    itemLabel={`${clergyById.get(a.clergyId)?.name ?? "Membro"} (${ROLE_LABELS[a.role]})`}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
