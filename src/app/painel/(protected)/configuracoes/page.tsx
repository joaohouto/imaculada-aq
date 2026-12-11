import { redirect } from "next/navigation";
import {
  CheckCircleIcon,
  GearIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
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
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { getSiteSettingsForAdmin } from "@/server/services/site-settings-service";
import { updateSiteSettingsAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelSettingsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }
  if (!can(actor, "read", { type: "site_settings" })) {
    redirect("/painel/proibido");
  }

  const [settings, params] = await Promise.all([
    getSiteSettingsForAdmin(actor),
    searchParams,
  ]);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Configurações do site</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Dados institucionais, contatos da secretaria, redes sociais e janela
          da transmissão ao vivo. Alterações atualizam imediatamente o rodapé e
          a página de contato.
        </p>
      </div>

      {params.ok && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
        >
          <CheckCircleIcon
            aria-hidden="true"
            weight="fill"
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
            weight="fill"
            className="size-5"
          />
          <span>{params.erro}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <GearIcon aria-hidden="true" weight="fill" className="size-5" />
            Identidade, contatos e transmissão
          </CardTitle>
          <CardDescription>
            Todos os campos são validados antes de gravar e ficam registrados no
            log de auditoria.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action={updateSiteSettingsAction}
            className="grid gap-5 sm:grid-cols-2"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="officialName">Nome oficial da paróquia</Label>
              <Input
                id="officialName"
                name="officialName"
                required
                defaultValue={settings.officialName}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="aliases">
                Nomes populares (separados por vírgula)
              </Label>
              <Input
                id="aliases"
                name="aliases"
                defaultValue={settings.aliases.join(", ")}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="address">Endereço da Igreja Matriz</Label>
              <Input
                id="address"
                name="address"
                defaultValue={settings.address}
                placeholder="Rua, número, bairro — Aquidauana-MS"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="geoLat">Latitude (opcional)</Label>
              <Input
                id="geoLat"
                name="geoLat"
                type="number"
                step="any"
                defaultValue={settings.geo?.lat ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="geoLng">Longitude (opcional)</Label>
              <Input
                id="geoLng"
                name="geoLng"
                type="number"
                step="any"
                defaultValue={settings.geo?.lng ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Telefone da secretaria</Label>
              <Input
                id="phone"
                name="phone"
                defaultValue={settings.phone}
                placeholder="(67) 0000-0000"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="whatsappUrl">
                Link do WhatsApp da secretaria
              </Label>
              <Input
                id="whatsappUrl"
                name="whatsappUrl"
                type="url"
                defaultValue={settings.whatsappUrl ?? ""}
                placeholder="https://wa.me/5567..."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail institucional</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={settings.email ?? ""}
                placeholder="secretaria@paroquia.org.br"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="instagram">Instagram (URL)</Label>
              <Input
                id="instagram"
                name="instagram"
                type="url"
                defaultValue={settings.socials.instagram ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="facebook">Facebook (URL)</Label>
              <Input
                id="facebook"
                name="facebook"
                type="url"
                defaultValue={settings.socials.facebook ?? ""}
                placeholder="https://www.facebook.com/..."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="youtube">YouTube (URL do canal)</Label>
              <Input
                id="youtube"
                name="youtube"
                type="url"
                defaultValue={settings.socials.youtube ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="youtubeChannelId">ID do canal do YouTube</Label>
              <Input
                id="youtubeChannelId"
                name="youtubeChannelId"
                defaultValue={settings.youtubeChannelId}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="minutesBefore">
                Transmissão: minutos antes do início
              </Label>
              <Input
                id="minutesBefore"
                name="minutesBefore"
                type="number"
                min={0}
                max={120}
                defaultValue={settings.livestream.minutesBefore}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="minutesAfter">
                Transmissão: minutos depois do início
              </Label>
              <Input
                id="minutesAfter"
                name="minutesAfter"
                type="number"
                min={15}
                max={360}
                defaultValue={settings.livestream.minutesAfter}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="imagePolicyVersion">
                Versão da política de imagem
              </Label>
              <Input
                id="imagePolicyVersion"
                name="imagePolicyVersion"
                defaultValue={settings.imagePolicyVersion}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <Button type="submit">Salvar configurações</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
