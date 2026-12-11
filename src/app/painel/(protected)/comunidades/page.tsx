import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircleIcon,
  ChurchIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelCommunities } from "@/server/services/community-service";
import { saveCommunityAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelCommunitiesPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "community" })) redirect("/painel/proibido");

  const [communities, params] = await Promise.all([
    listPanelCommunities(actor),
    searchParams,
  ]);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Comunidades</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre a Igreja Matriz e as demais comunidades da paróquia com
          endereço e coordenadas para o mapa.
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
            <ChurchIcon aria-hidden="true" weight="bold" className="size-5" />
            Nova comunidade
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={saveCommunityAction}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="comm-name">Nome</Label>
              <Input
                id="comm-name"
                name="name"
                required
                placeholder="Ex.: Comunidade São José"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="comm-address">Endereço</Label>
              <Input
                id="comm-address"
                name="address"
                placeholder="Rua, número, bairro — Aquidauana-MS"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="comm-lat">Latitude (opcional)</Label>
              <Input
                id="comm-lat"
                name="geoLat"
                type="number"
                step="any"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="comm-lng">Longitude (opcional)</Label>
              <Input
                id="comm-lng"
                name="geoLng"
                type="number"
                step="any"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">Salvar comunidade</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-2xl font-semibold">
          Comunidades cadastradas ({communities.length})
        </h2>
        {communities.map((c) => (
          <Card key={c.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="font-semibold text-[var(--color-azul-profundo)]">
                  {c.name}
                </p>
                <p className="text-sm text-[var(--color-tinta-suave)]">
                  {c.address || "Endereço pendente"}
                </p>
              </div>
              <Link
                href={`/comunidades/${c.slug}`}
                className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Ver página
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
