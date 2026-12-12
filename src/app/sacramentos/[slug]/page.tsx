import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowSquareOutIcon,
  CheckCircleIcon,
  ClockIcon,
  MegaphoneIcon,
  PhoneIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  isValidSacramentSlug,
  SACRAMENT_SLUGS,
  type SacramentSlug,
} from "@/domain/sacraments/schema";
import {
  formatCivilDateLongPtBr,
  formatTimePtBr,
  toParishCivilDate,
} from "@/domain/time/civil-date";
import { buildSacramentFaqJsonLd, loadSacramentPage } from "@/lib/sacraments";
import { listActiveSacramentNotices } from "@/server/services/post-service";
import { getPublicScheduleBundle } from "@/server/services/schedule-service";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { SacramentFaq } from "@/ui/sacraments/sacrament-faq";

export const dynamic = "force-dynamic";

const WEEKDAY_LABELS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;

export function generateStaticParams(): Array<{ slug: SacramentSlug }> {
  return SACRAMENT_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isValidSacramentSlug(slug)) {
    return { title: "Sacramento não encontrado" };
  }

  const page = await loadSacramentPage(slug);
  return {
    title: page.data.title,
    description: page.data.description,
  };
}

export default async function SacramentDetailPage({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isValidSacramentSlug(slug)) {
    notFound();
  }

  const today = toParishCivilDate(new Date());
  const [page, notices, settings, scheduleBundle] = await Promise.all([
    loadSacramentPage(slug),
    listActiveSacramentNotices(slug, today, 3),
    getPublicSiteSettings(),
    slug === "confissao" ? getPublicScheduleBundle() : Promise.resolve(null),
  ]);

  const { data } = page;
  const faqJsonLd = buildSacramentFaqJsonLd(data);
  const confessionEntries = scheduleBundle
    ? scheduleBundle.entries.filter((e) => e.type === "confession")
    : [];

  return (
    <MdxPageLayout
      title={data.title}
      subtitle={data.need}
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "Sacramentos", href: "/sacramentos" },
        { label: data.title },
      ]}
    >
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <div className="space-y-8">
        {/* Avisos ativos deste sacramento (E13-5) */}
        {notices.length > 0 && (
          <section
            aria-labelledby="sec-avisos-deste-sacramento"
            className="space-y-3 rounded-[var(--radius-card)] border-2 border-[var(--color-dourado)] bg-[var(--color-pedra)] p-5"
          >
            <h2
              id="sec-avisos-deste-sacramento"
              className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-azul-profundo)]"
            >
              <MegaphoneIcon
                aria-hidden="true"
                weight="regular"
                className="size-5 text-[var(--color-azul-mariano)]"
              />
              Avisos atuais
            </h2>
            <ul className="space-y-2.5">
              {notices.map((notice) => (
                <li
                  key={notice.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-3.5"
                >
                  <div>
                    <p className="font-semibold text-[var(--color-azul-profundo)]">
                      {notice.title}
                    </p>
                    <p className="text-sm text-[var(--color-tinta-suave)]">
                      {notice.summary}
                    </p>
                  </div>
                  <Link
                    href={`/noticias/${notice.slug}`}
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    Ler aviso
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

        {/* 1. Em poucas palavras */}
        <section aria-labelledby="sec-resumo" className="space-y-3">
          <h2
            id="sec-resumo"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Em poucas palavras
          </h2>
          <p className="text-lg leading-relaxed text-[var(--color-tinta)]">
            {data.summary}
          </p>
          <p className="text-base leading-relaxed text-[var(--color-tinta-suave)]">
            <strong className="text-[var(--color-azul-profundo)]">
              Quem pode receber:
            </strong>{" "}
            {data.who}
          </p>
        </section>

        {/* 2. Como se preparar (passos numerados) */}
        <section aria-labelledby="sec-passos" className="space-y-4">
          <h2
            id="sec-passos"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Como se preparar
          </h2>
          <ol className="space-y-3">
            {data.steps.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-4"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-azul-mariano)] text-sm font-bold text-[var(--color-branco)]">
                  {index + 1}
                </span>
                <div className="space-y-1">
                  <p className="font-semibold text-[var(--color-azul-profundo)]">
                    {step.title}
                  </p>
                  <p className="text-base text-[var(--color-tinta)]">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 3. Documentos */}
        <section aria-labelledby="sec-documentos" className="space-y-3">
          <h2
            id="sec-documentos"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Documentos
          </h2>
          {data.documents.length === 0 ? (
            <p className="rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4 text-base text-[var(--color-tinta-suave)]">
              Consulte a secretaria paroquial para confirmar a lista completa de
              documentos conforme a sua situação.
            </p>
          ) : (
            <ul className="space-y-2 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-5">
              {data.documents.map((docItem) => (
                <li
                  key={docItem}
                  className="flex items-start gap-2.5 text-base"
                >
                  <CheckCircleIcon
                    aria-hidden="true"
                    weight="regular"
                    className="mt-0.5 size-5 shrink-0 text-[var(--color-azul-mariano)]"
                  />
                  <span>{docItem}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 4. Onde e quando */}
        <section aria-labelledby="sec-onde-quando" className="space-y-3">
          <h2
            id="sec-onde-quando"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Onde e quando
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-tinta)]">
            {data.whenWhere.text}
          </p>

          {slug === "confissao" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-lg text-[var(--color-azul-profundo)]">
                  <ClockIcon
                    aria-hidden="true"
                    weight="regular"
                    className="size-5"
                  />
                  Horários regulares de confissão
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {confessionEntries.length === 0 ? (
                  <p className="text-sm text-[var(--color-tinta-suave)]">
                    Consulte a página de horários para verificar o atendimento
                    desta semana.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--color-borda)]">
                    {confessionEntries.map((entry) => (
                      <li
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                      >
                        <span className="font-semibold text-[var(--color-azul-profundo)]">
                          {WEEKDAY_LABELS[entry.weekday]}
                        </span>
                        <span className="font-bold tabular-nums">
                          {entry.slots
                            .map((s) =>
                              s.end
                                ? `${formatTimePtBr(s.start)} às ${formatTimePtBr(s.end)}`
                                : formatTimePtBr(s.start),
                            )
                            .join(" · ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href="/horarios"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  Ver programação completa e exceções em Horários
                  <ArrowRightIcon
                    aria-hidden="true"
                    weight="regular"
                    className="size-4"
                  />
                </Link>
              </CardContent>
            </Card>
          )}
        </section>

        {/* 5. Quem procurar */}
        <section aria-labelledby="sec-quem-procurar" className="space-y-3">
          <h2
            id="sec-quem-procurar"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Quem procurar
          </h2>
          <Card>
            <CardContent className="space-y-4 pt-6">
              <p className="text-base text-[var(--color-tinta)]">
                O primeiro contato é feito pela{" "}
                <strong>Secretaria Paroquial</strong> (sem formulários online
                que coletam dados pessoais).
              </p>
              <div className="flex flex-wrap gap-3">
                {settings.whatsappUrl && (
                  <a
                    href={settings.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-5 py-2.5 text-sm font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
                  >
                    <WhatsappLogoIcon
                      aria-hidden="true"
                      weight="regular"
                      className="size-4"
                    />
                    Falar pelo WhatsApp
                  </a>
                )}
                {settings.phone && (
                  <a
                    href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-5 py-2.5 text-sm font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
                  >
                    <PhoneIcon
                      aria-hidden="true"
                      weight="regular"
                      className="size-4"
                    />
                    {settings.phone}
                  </a>
                )}
                <Link
                  href="/contato"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-5 py-2.5 text-sm font-semibold text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
                >
                  Horários e endereço da Secretaria
                </Link>
                {data.contact.pastoralSlug && (
                  <Link
                    href={`/pastorais/${data.contact.pastoralSlug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-5 py-2.5 text-sm font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
                  >
                    Conhecer a pastoral responsável
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 6. Perguntas frequentes */}
        {data.faq.length > 0 && (
          <section aria-labelledby="sec-faq" className="space-y-3">
            <h2
              id="sec-faq"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Perguntas frequentes
            </h2>
            <SacramentFaq items={data.faq} />
          </section>
        )}

        {/* 7. Para saber mais */}
        {data.learnMore.length > 0 && (
          <section aria-labelledby="sec-saiba-mais" className="space-y-3">
            <h2
              id="sec-saiba-mais"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Para saber mais
            </h2>
            <ul className="space-y-2">
              {data.learnMore.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    {link.label}
                    <ArrowSquareOutIcon
                      aria-hidden="true"
                      weight="regular"
                      className="size-4"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 8. Rodapé com revisão */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-borda)] pt-6 text-sm text-[var(--color-tinta-suave)]">
          {data.status === "reviewed" && data.reviewedAt ? (
            <p>
              Informações atualizadas em{" "}
              <span className="first-letter:uppercase">
                {formatCivilDateLongPtBr(data.reviewedAt)}
              </span>
              . Revisadas pelo pároco ({data.reviewedBy}).
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Em revisão pastoral</Badge>
              <span>
                Orientações gerais aguardando revisão final do pároco e da
                secretaria.
              </span>
            </div>
          )}

          <Link
            href="/sacramentos"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
          >
            <ArrowLeftIcon
              aria-hidden="true"
              weight="regular"
              className="size-4"
            />
            Voltar para todos os sacramentos
          </Link>
        </footer>
      </div>
    </MdxPageLayout>
  );
}
