import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  CalendarBlankIcon,
  MapPinIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deriveOccurrenceDisplayStatus } from "@/domain/events/event-state";
import {
  formatCivilDateLongPtBr,
  toParishCivilDate,
} from "@/domain/time/civil-date";
import { buildEventJsonLd } from "@/lib/seo";
import { getPublicEventEdition } from "@/server/services/event-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ serie: string; ano: string }>;
}): Promise<Metadata> {
  const { serie, ano } = await params;
  const year = Number(ano);
  const data = await getPublicEventEdition(serie, year);
  if (!data) {
    return { title: "Evento não encontrado" };
  }
  return {
    title: `${data.series.name} ${data.occurrence.year}`,
    description: data.series.description || data.series.name,
  };
}

export default async function EventEditionPage({
  params,
}: {
  readonly params: Promise<{ serie: string; ano: string }>;
}) {
  const { serie, ano } = await params;
  const year = Number(ano);
  const data = await getPublicEventEdition(serie, year);

  if (!data) {
    notFound();
  }

  const { series, occurrence } = data;
  const today = toParishCivilDate(new Date());
  const displayStatus = deriveOccurrenceDisplayStatus(occurrence, today);
  const jsonLd = buildEventJsonLd(series, occurrence);

  const statusText =
    displayStatus === "completed"
      ? "Realizado"
      : displayStatus === "cancelled"
        ? "Cancelado"
        : displayStatus === "to_confirm"
          ? "Data a confirmar"
          : "Confirmado";

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <MdxPageLayout
        title={`${series.name} ${occurrence.year}`}
        subtitle={series.description || undefined}
        breadcrumbs={[
          { label: "Início", href: "/" },
          { label: "Calendário", href: "/calendario" },
          { label: `${series.name} ${occurrence.year}` },
        ]}
      >
        <div className="space-y-8">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary">{statusText}</Badge>
          </div>

          <Card>
            <CardContent className="space-y-3 py-6 text-base">
              <p className="flex items-center gap-2 text-[var(--color-azul-profundo)]">
                <CalendarBlankIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5 shrink-0"
                />
                <strong>Data:</strong>{" "}
                {occurrence.startDate ? (
                  <span className="inline-block first-letter:uppercase">
                    {formatCivilDateLongPtBr(occurrence.startDate)}
                    {occurrence.endDate &&
                    occurrence.endDate !== occurrence.startDate
                      ? ` a ${formatCivilDateLongPtBr(occurrence.endDate)}`
                      : ""}
                  </span>
                ) : (
                  "Data a confirmar"
                )}
              </p>

              {occurrence.location && (
                <p className="flex items-center gap-2 text-[var(--color-tinta)]">
                  <MapPinIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5 shrink-0 text-[var(--color-azul-mariano)]"
                  />
                  <strong>Local:</strong> {occurrence.location}
                </p>
              )}
            </CardContent>
          </Card>

          {occurrence.program.length > 0 && (
            <section aria-labelledby="sec-programacao" className="space-y-4">
              <h2
                id="sec-programacao"
                className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
              >
                Programação
              </h2>
              <div className="space-y-3">
                {occurrence.program.map((day) => (
                  <Card key={day.dayLabel}>
                    <CardHeader>
                      <CardTitle className="text-lg">{day.dayLabel}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc space-y-1 pl-5">
                        {day.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          <div className="border-t border-[var(--color-borda)] pt-6">
            <Link
              href="/calendario"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              <ArrowLeftIcon
                aria-hidden="true"
                weight="light"
                className="size-4"
              />
              Voltar para o calendário
            </Link>
          </div>
        </div>
      </MdxPageLayout>
    </>
  );
}
