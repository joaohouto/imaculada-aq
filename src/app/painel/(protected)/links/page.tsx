import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircleIcon,
  LinkSimpleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelLinkItems } from "@/server/services/banner-link-service";
import {
  createLinkItemAction,
  toggleLinkItemAction,
  updateLinkOrderAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelLinksPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "link_item" })) redirect("/painel/proibido");

  const [links, params] = await Promise.all([
    listPanelLinkItems(actor),
    searchParams,
  ]);

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold">Linktree (/links)</h1>
          <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
            Botões exibidos na página da bio do Instagram, em ordem crescente e
            respeitando início e fim opcionais.
          </p>
        </div>
        <Link
          href="/links"
          className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
        >
          Ver página /links
        </Link>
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
            <LinkSimpleIcon
              aria-hidden="true"
              weight="bold"
              className="size-5"
            />
            Adicionar botão
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={createLinkItemAction}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5">
              <Label htmlFor="link-label">Texto do botão</Label>
              <Input
                id="link-label"
                name="label"
                required
                placeholder="Ex.: Horários de Missa"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-url">Destino (caminho ou URL)</Label>
              <Input
                id="link-url"
                name="url"
                required
                placeholder="/horarios ou https://..."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="link-order">Ordem</Label>
              <Input
                id="link-order"
                name="order"
                type="number"
                defaultValue={links.length + 1}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="link-start">Início (opcional)</Label>
                <Input
                  id="link-start"
                  name="startDate"
                  type="date"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="link-end">Fim (opcional)</Label>
                <Input
                  id="link-end"
                  name="endDate"
                  type="date"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit">Adicionar botão</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-2xl font-semibold">
          Botões cadastrados ({links.length})
        </h2>
        {links.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">#{item.order}</Badge>
                  <span className="font-semibold text-[var(--color-azul-profundo)]">
                    {item.label}
                  </span>
                  {!item.active && (
                    <Badge variant="destructive">Arquivado</Badge>
                  )}
                </div>
                <p className="text-sm text-[var(--color-tinta-suave)]">
                  {item.url}
                  {item.startDate || item.endDate
                    ? ` · Período: ${item.startDate ?? "..."} a ${item.endDate ?? "..."}`
                    : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <form
                  action={updateLinkOrderAction}
                  className="flex items-center gap-2"
                >
                  <input type="hidden" name="id" value={item.id} />
                  <Input
                    name="order"
                    type="number"
                    aria-label={`Ordem de ${item.label}`}
                    defaultValue={item.order}
                    className="min-h-11 w-20 bg-[var(--color-branco)]"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    Reordenar
                  </Button>
                </form>

                <form action={toggleLinkItemAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <input
                    type="hidden"
                    name="active"
                    value={String(!item.active)}
                  />
                  <Button type="submit" variant="outline" size="sm">
                    {item.active ? "Arquivar" : "Reativar"}
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
