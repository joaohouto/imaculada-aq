import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  CrossIcon,
  DropIcon,
  FlameIcon,
  FlowerIcon,
  HandHeartIcon,
  HandsPrayingIcon,
  HeartIcon,
  InfoIcon,
  MegaphoneIcon,
  SunIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  SACRAMENT_GROUPS,
  SACRAMENT_GROUP_LABELS,
  SACRAMENT_LABELS,
  type SacramentSlug,
} from "@/domain/sacraments/schema";

const SACRAMENT_ICONS: Record<SacramentSlug, typeof DropIcon> = {
  batismo: DropIcon,
  eucaristia: SunIcon,
  crisma: FlameIcon,
  confissao: HandsPrayingIcon,
  "uncao-dos-enfermos": HandHeartIcon,
  matrimonio: HeartIcon,
  ordem: CrossIcon,
  exequias: FlowerIcon,
};
import { toParishCivilDate } from "@/domain/time/civil-date";
import { listAllSacramentPages } from "@/lib/sacraments";
import { listAllActiveSacramentNotices } from "@/server/services/post-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sacramentos e Exéquias",
  description:
    "Orientações sobre Batismo, Eucaristia, Crisma, Confissão, Unção dos Enfermos, Matrimônio, Ordem e Exéquias na Paróquia Nossa Senhora da Imaculada Conceição.",
};

export default async function SacramentosIndexPage() {
  const today = toParishCivilDate(new Date());
  const [pages, activeNotices] = await Promise.all([
    listAllSacramentPages(),
    listAllActiveSacramentNotices(today, 4),
  ]);

  return (
    <MdxPageLayout
      title="Sacramentos e Exéquias"
      subtitle="Escolha abaixo o que você e sua família precisam agora, ou navegue pelos sacramentos organizados pela tradição da Igreja."
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "A Paróquia" },
        { label: "Sacramentos" },
      ]}
    >
      <div className="space-y-10">
        {/* Avisos ativos de sacramentos (turmas abertas, prazos) */}
        {activeNotices.length > 0 && (
          <section
            aria-labelledby="sec-avisos-sacramentos"
            className="space-y-3 rounded-[var(--radius-card)] border-2 border-[var(--color-dourado)] bg-[var(--color-pedra)] p-5"
          >
            <h2
              id="sec-avisos-sacramentos"
              className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-azul-profundo)]"
            >
              <MegaphoneIcon
                aria-hidden="true"
                weight="regular"
                className="size-5 text-[var(--color-azul-mariano)]"
              />
              Avisos e inscrições abertas
            </h2>
            <ul className="space-y-2.5">
              {activeNotices.map((notice) => (
                <li
                  key={notice.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-3.5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.sacramentSlug && (
                        <Badge variant="secondary">
                          {SACRAMENT_LABELS[notice.sacramentSlug]}
                        </Badge>
                      )}
                      <span className="font-semibold text-[var(--color-azul-profundo)]">
                        {notice.title}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--color-tinta-suave)]">
                      {notice.summary}
                    </p>
                  </div>
                  <Link
                    href={`/noticias/${notice.slug}`}
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    Ver detalhes
                    <ArrowRightIcon
                      aria-hidden="true"
                      weight="regular"
                      className="size-4"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 1. Atalhos por necessidade da família (docs/11) */}
        <section aria-labelledby="sec-por-necessidade" className="space-y-4">
          <h2
            id="sec-por-necessidade"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Como podemos ajudar hoje?
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {pages.map(({ data }) => {
              const Icon = SACRAMENT_ICONS[data.slug];
              return (
                <Link
                  key={data.slug}
                  href={`/sacramentos/${data.slug}`}
                  className="group flex min-h-28 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-5 transition-colors duration-150 hover:border-[var(--color-azul-mariano)] hover:bg-[var(--color-marfim)]"
                >
                  <div className="space-y-2">
                    <Icon
                      aria-hidden="true"
                      weight="light"
                      className="size-6 text-[var(--color-azul-mariano)]"
                    />
                    <div className="space-y-1">
                      <p className="font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)] group-hover:text-[var(--color-azul-mariano)]">
                        {data.need}
                      </p>
                      <p className="text-sm text-[var(--color-tinta-suave)]">
                        {data.title}
                      </p>
                    </div>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-azul-mariano)]">
                    Ver orientações
                    <ArrowRightIcon
                      aria-hidden="true"
                      weight="regular"
                      className="size-4 transition-transform duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Aviso importante do índice (docs/11) */}
        <div
          role="note"
          className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4 text-base text-[var(--color-tinta)]"
        >
          <InfoIcon
            aria-hidden="true"
            weight="regular"
            className="mt-0.5 size-5 shrink-0 text-[var(--color-azul-mariano)]"
          />
          <p>
            <strong>Cada situação tem detalhes.</strong> Confirme na{" "}
            <Link
              href="/contato"
              className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              secretaria paroquial
            </Link>{" "}
            antes de reunir os documentos.
          </p>
        </div>

        {/* 2. Agrupamento tradicional da Igreja */}
        <section aria-labelledby="sec-grupos" className="space-y-6">
          <h2
            id="sec-grupos"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Organização na tradição da Igreja
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            {SACRAMENT_GROUPS.map((group) => {
              const items = pages.filter((p) => p.data.group === group);
              const meta = SACRAMENT_GROUP_LABELS[group];
              return (
                <Card key={group}>
                  <CardHeader>
                    <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                      {meta.title}
                    </CardTitle>
                    <CardDescription>{meta.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {items.map(({ data }) => (
                        <li key={data.slug}>
                          <Link
                            href={`/sacramentos/${data.slug}`}
                            className="inline-flex min-h-10 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
                          >
                            {data.title}
                            <ArrowRightIcon
                              aria-hidden="true"
                              weight="regular"
                              className="size-4"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </MdxPageLayout>
  );
}
