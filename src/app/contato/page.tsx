import type { Metadata } from "next";
import {
  ClockIcon,
  EnvelopeSimpleIcon,
  FacebookLogoIcon,
  InstagramLogoIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsappLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const metadata: Metadata = {
  title: "Contato e Secretaria",
  description:
    "Horário de atendimento da secretaria paroquial, endereço, telefone, WhatsApp e redes sociais da Paróquia Nossa Senhora da Imaculada Conceição.",
};

export default async function ContatoPage() {
  const settings = await getPublicSiteSettings();
  const mapUrl = settings.geo
    ? `https://www.google.com/maps/search/?api=1&query=${settings.geo.lat},${settings.geo.lng}`
    : undefined;

  return (
    <MdxPageLayout
      title="Contato e Secretaria"
      subtitle="Fale com a secretaria paroquial para informações sobre sacramentos, intenções de missa, visitação e documentos."
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Contato" }]}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
              <ClockIcon aria-hidden="true" weight="light" className="size-5" />
              Horário da Secretaria
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-base text-[var(--color-tinta)]">
            <p>
              <strong>Segunda a sexta-feira:</strong> 8h às 11h e 13h às 17h30.
            </p>
            <p className="text-[var(--color-tinta-suave)]">
              Sábado e domingo: sem atendimento da secretaria.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
              <PhoneIcon aria-hidden="true" weight="light" className="size-5" />
              Canais de atendimento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-base text-[var(--color-tinta)]">
            {settings.phone ? (
              <p>
                <strong>Telefone:</strong> {settings.phone}
              </p>
            ) : (
              <p className="text-[var(--color-tinta-suave)]">
                Telefone em confirmação com a secretaria paroquial.
              </p>
            )}

            {settings.whatsappUrl && (
              <div>
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-5 py-2.5 font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
                >
                  <WhatsappLogoIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                  Conversar no WhatsApp
                </a>
              </div>
            )}

            {settings.email && (
              <p className="flex items-center gap-2">
                <EnvelopeSimpleIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5 text-[var(--color-azul-mariano)]"
                />
                <a
                  href={`mailto:${settings.email}`}
                  className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  {settings.email}
                </a>
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
              <MapPinIcon
                aria-hidden="true"
                weight="light"
                className="size-5"
              />
              Onde estamos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-base text-[var(--color-tinta)]">
            <p>{settings.address || "Igreja Matriz · Aquidauana-MS"}</p>
            {mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Abrir no mapa
              </a>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
              Redes oficiais
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {settings.socials.instagram && (
              <a
                href={settings.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 py-2 font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                <InstagramLogoIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5"
                />
                Instagram
              </a>
            )}
            {settings.socials.facebook && (
              <a
                href={settings.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 py-2 font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                <FacebookLogoIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5"
                />
                Facebook
              </a>
            )}
            {settings.socials.youtube && (
              <a
                href={settings.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 py-2 font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                <YoutubeLogoIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5"
                />
                YouTube
              </a>
            )}
          </CardContent>
        </Card>
      </div>
    </MdxPageLayout>
  );
}
