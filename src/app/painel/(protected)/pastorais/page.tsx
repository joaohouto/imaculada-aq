import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASTORAL_KINDS, type PastoralKind } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelPastorals } from "@/server/services/pastoral-service";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { FormSelect } from "@/ui/forms/form-select";
import { ImageUploadField } from "@/ui/forms/image-upload-field";
import { ToastActionForm } from "@/ui/forms/toast-action-form";
import { createPastoralAction, updatePastoralAction } from "./actions";

export const dynamic = "force-dynamic";

const KIND_LABELS: Record<PastoralKind, string> = {
  pastoral: "Pastoral",
  movement: "Movimento",
  service: "Serviço",
};

export default async function PanelPastoralsPage() {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");

  const canAccess =
    can(actor, "read", { type: "pastoral" }) ||
    (actor.role === "coordinator" && actor.pastoralIds.length > 0);
  if (!canAccess) redirect("/painel/proibido");

  const pastorals = await listPanelPastorals(actor);
  const canCreate = can(actor, "create", { type: "pastoral" });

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

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">
            Cadastradas ({pastorals.length})
          </h2>
          {canCreate && (
            <CreateDialog
              triggerLabel="Nova pastoral"
              title="Nova pastoral, movimento ou serviço"
              description="Contatos públicos só aparecem no site com consentimento explícito."
            >
              <ToastActionForm
                action={createPastoralAction}
                resetOnSuccess
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="pastoral-name">Nome</Label>
                  <Input
                    id="pastoral-name"
                    name="name"
                    required
                    placeholder="Ex.: Pastoral da Comunicação (Pascom)"
                    className="min-h-11 bg-[var(--color-branco)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pastoral-kind">Tipo</Label>
                  <FormSelect
                    id="pastoral-kind"
                    name="kind"
                    defaultValue="pastoral"
                    options={PASTORAL_KINDS.map((k) => ({
                      value: k,
                      label: KIND_LABELS[k],
                    }))}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pastoral-desc">Descrição</Label>
                  <Input
                    id="pastoral-desc"
                    name="description"
                    placeholder="O que esta pastoral realiza na paróquia"
                    className="min-h-11 bg-[var(--color-branco)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploadField
                    id="pastoral-photo"
                    name="photoUrl"
                    folder="institutional"
                    label="Imagem da pastoral (opcional)"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pastoral-contact">
                    Contato público (opcional)
                  </Label>
                  <Input
                    id="pastoral-contact"
                    name="publicContact"
                    placeholder="Ex.: Nome e telefone ou e-mail"
                    className="min-h-11 bg-[var(--color-branco)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      name="contactConsent"
                      className="size-5 accent-[var(--color-azul-mariano)]"
                    />
                    Há consentimento explícito para exibir este contato
                    publicamente (LGPD)
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit">Cadastrar pastoral</Button>
                </div>
              </ToastActionForm>
            </CreateDialog>
          )}
        </div>
        {pastorals.map((item) => (
          <Card key={item.id}>
            <CardContent className="space-y-4 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-semibold text-[var(--color-azul-profundo)]">
                    {item.name}
                  </span>
                  <Badge variant="secondary">{KIND_LABELS[item.kind]}</Badge>
                </div>
                <Link
                  href={`/pastorais/${item.slug}`}
                  className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  Ver página
                </Link>
              </div>

              <ToastActionForm
                action={updatePastoralAction}
                className="grid gap-3 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-2"
              >
                <input type="hidden" name="pastoralId" value={item.id} />
                <div className="space-y-1">
                  <Label htmlFor={`name-${item.id}`}>Nome</Label>
                  <Input
                    id={`name-${item.id}`}
                    name="name"
                    required
                    defaultValue={item.name}
                    className="min-h-11 bg-[var(--color-branco)]"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`kind-${item.id}`}>Tipo</Label>
                  <FormSelect
                    id={`kind-${item.id}`}
                    name="kind"
                    defaultValue={item.kind}
                    options={PASTORAL_KINDS.map((k) => ({
                      value: k,
                      label: KIND_LABELS[k],
                    }))}
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor={`desc-${item.id}`}>Descrição</Label>
                  <Input
                    id={`desc-${item.id}`}
                    name="description"
                    defaultValue={item.description}
                    className="min-h-11 bg-[var(--color-branco)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploadField
                    id={`photo-${item.id}`}
                    name="photoUrl"
                    folder="institutional"
                    label="Imagem da pastoral (opcional)"
                    defaultValue={item.photoUrl ?? ""}
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor={`contact-${item.id}`}>Contato público</Label>
                  <Input
                    id={`contact-${item.id}`}
                    name="publicContact"
                    defaultValue={item.publicContact ?? ""}
                    className="min-h-11 bg-[var(--color-branco)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      name="contactConsent"
                      defaultChecked={item.contactConsent}
                      className="size-5 accent-[var(--color-azul-mariano)]"
                    />
                    Exibir contato no site (consentimento LGPD)
                  </label>
                </div>
                <div>
                  <Button type="submit" variant="secondary" size="sm">
                    Salvar pastoral
                  </Button>
                </div>
              </ToastActionForm>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
