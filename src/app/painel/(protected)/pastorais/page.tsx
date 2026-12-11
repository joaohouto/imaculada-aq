import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircleIcon,
  UsersThreeIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASTORAL_KINDS, type PastoralKind } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelPastorals } from "@/server/services/pastoral-service";
import { createPastoralAction, updatePastoralAction } from "./actions";

export const dynamic = "force-dynamic";

const KIND_LABELS: Record<PastoralKind, string> = {
  pastoral: "Pastoral",
  movement: "Movimento",
  service: "Serviço",
};

export default async function PanelPastoralsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");

  const canAccess =
    can(actor, "read", { type: "pastoral" }) ||
    (actor.role === "coordinator" && actor.pastoralIds.length > 0);
  if (!canAccess) redirect("/painel/proibido");

  const canCreate = can(actor, "create", { type: "pastoral" });
  const [pastorals, params] = await Promise.all([
    listPanelPastorals(actor),
    searchParams,
  ]);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">
          Pastorais, movimentos e serviços
        </h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          O contato público só é exibido no site quando o consentimento está
          marcado (LGPD).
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

      {canCreate && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <UsersThreeIcon
                aria-hidden="true"
                weight="bold"
                className="size-5"
              />
              Nova pastoral, movimento ou serviço
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              action={createPastoralAction}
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
                <select
                  id="pastoral-kind"
                  name="kind"
                  defaultValue="pastoral"
                  className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base"
                >
                  {PASTORAL_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {KIND_LABELS[k]}
                    </option>
                  ))}
                </select>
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
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Cadastradas ({pastorals.length})
        </h2>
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

              <form
                action={updatePastoralAction}
                className="grid gap-3 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-2"
              >
                <input type="hidden" name="pastoralId" value={item.id} />
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor={`desc-${item.id}`}>Descrição</Label>
                  <Input
                    id={`desc-${item.id}`}
                    name="description"
                    defaultValue={item.description}
                    className="min-h-11 bg-[var(--color-branco)]"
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
              </form>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
