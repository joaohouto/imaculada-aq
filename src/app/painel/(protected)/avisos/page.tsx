import { redirect } from "next/navigation";
import {
  BellIcon,
  CheckCircleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BANNER_TONES } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { getSessionUser } from "@/server/auth/session";
import { listPanelBanners } from "@/server/services/banner-link-service";
import { createBannerAction, toggleBannerAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelBannersPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "banner" })) redirect("/painel/proibido");

  const [banners, params] = await Promise.all([
    listPanelBanners(actor),
    searchParams,
  ]);
  const today = toParishCivilDate(new Date());

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Avisos no topo do site</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Faixas de aviso exibidas na Home durante o período definido. O aviso
          some sozinho após a data final.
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
            <BellIcon aria-hidden="true" weight="bold" className="size-5" />
            Novo aviso
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={createBannerAction}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="banner-text">Texto do aviso</Label>
              <Input
                id="banner-text"
                name="text"
                required
                placeholder="Ex.: Secretaria fechada nesta sexta-feira por feriado."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-href">Link (opcional)</Label>
              <Input
                id="banner-href"
                name="href"
                placeholder="/horarios ou https://..."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-tone">Tom do aviso</Label>
              <select
                id="banner-tone"
                name="tone"
                defaultValue="info"
                className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base"
              >
                {BANNER_TONES.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone === "alert" ? "Alerta importante" : "Informativo"}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-start">Início</Label>
              <Input
                id="banner-start"
                name="startDate"
                type="date"
                required
                defaultValue={today}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-end">Fim</Label>
              <Input
                id="banner-end"
                name="endDate"
                type="date"
                required
                defaultValue={today}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit">Publicar aviso</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-2xl font-semibold">
          Avisos cadastrados ({banners.length})
        </h2>
        {banners.map((b) => (
          <Card key={b.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={b.tone === "alert" ? "destructive" : "secondary"}
                  >
                    {b.tone === "alert" ? "Alerta" : "Info"}
                  </Badge>
                  <span className="font-semibold text-[var(--color-azul-profundo)]">
                    {b.text}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-tinta-suave)]">
                  Período: {b.startDate} a {b.endDate}
                </p>
              </div>
              <form action={toggleBannerAction}>
                <input type="hidden" name="id" value={b.id} />
                <input type="hidden" name="active" value={String(!b.active)} />
                <Button type="submit" variant="outline" size="sm">
                  {b.active ? "Arquivar" : "Reativar"}
                </Button>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
