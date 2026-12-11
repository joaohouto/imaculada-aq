import Link from "next/link";
import { CalendarBlankIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { buildCatholicChurchJsonLd } from "@/lib/seo";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { ArchFrame } from "@/ui/arch-frame";

export default async function HomePage() {
  const settings = await getPublicSiteSettings();
  const jsonLd = buildCatholicChurchJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="space-y-5 md:col-span-7">
            <h1 className="text-3xl font-semibold uppercase tracking-wide sm:text-4xl">
              {settings.officialName}
            </h1>
            <p className="max-w-[68ch] text-lg text-[var(--color-tinta)]">
              Aquidauana-MS · Diocese de Jardim. Conheça a história da nossa
              paróquia, as orientações sobre sacramentos, a ABINC e os canais de
              atendimento da secretaria.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/contato"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-5 py-2.5 text-base font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
              >
                <ClockIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Secretaria e contato
              </Link>
              <Link
                href="/sacramentos"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] px-5 py-2.5 text-base font-semibold text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
              >
                <CalendarBlankIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Sacramentos
              </Link>
            </div>
          </div>

          <div className="flex justify-center md:col-span-5">
            <ArchFrame className="h-72 w-56 sm:h-80 sm:w-64">
              <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--color-azul-profundo)] p-6 text-center text-[var(--color-branco)]">
                <span className="font-[family-name:var(--font-accent)] text-2xl text-[var(--color-ouro-claro)]">
                  Venha rezar conosco
                </span>
                <span className="mt-2 text-sm text-[var(--color-branco)]">
                  Matriz de Aquidauana
                </span>
              </div>
            </ArchFrame>
          </div>
        </div>
      </section>
    </>
  );
}
