import type { Metadata } from "next";
import { ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTimePtBr, toParishCivilDate } from "@/domain/time/civil-date";
import { loadMdxDocument } from "@/lib/mdx";
import { buildCatholicChurchJsonLd } from "@/lib/seo";
import { getPublicScheduleBundle } from "@/server/services/schedule-service";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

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

export async function generateMetadata(): Promise<Metadata> {
  const doc = await loadMdxDocument("matriz.mdx");
  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
  };
}

export default async function MatrizPage() {
  const [doc, settings, scheduleBundle] = await Promise.all([
    loadMdxDocument("matriz.mdx"),
    getPublicSiteSettings(),
    getPublicScheduleBundle(),
  ]);
  const jsonLd = buildCatholicChurchJsonLd(settings);
  const today = toParishCivilDate(new Date());

  const visitEntries = scheduleBundle.entries.filter((e) => e.type === "visit");
  const visitExceptions = scheduleBundle.exceptions.filter(
    (ex) =>
      ex.endDate >= today &&
      (ex.scope.types.length === 0 || ex.scope.types.includes("visit")),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MdxPageLayout
        title={doc.frontmatter.title}
        subtitle={doc.frontmatter.subtitle}
        breadcrumbs={[
          { label: "Início", href: "/" },
          { label: "A Paróquia" },
          { label: "A Matriz e Visitação" },
        ]}
      >
        <Card className="mb-8 border-[var(--color-borda)] bg-[var(--color-branco)]">
          <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
            <CardTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
              <ClockIcon aria-hidden="true" weight="light" className="size-5" />
              Horários de visitação cadastrados
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            {visitExceptions.length > 0 && (
              <div className="rounded-[var(--radius-field)] border border-[var(--color-dourado)] bg-[var(--color-marfim)] p-3 text-sm">
                <p className="font-semibold text-[var(--color-azul-profundo)]">
                  Avisos especiais de visitação:
                </p>
                <ul className="mt-1 space-y-1">
                  {visitExceptions.map((ex) => (
                    <li
                      key={ex.id}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <span>{ex.title}</span>
                      <Badge variant="secondary">
                        {ex.startDate} a {ex.endDate}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {visitEntries.length === 0 ? (
              <p className="text-base text-[var(--color-tinta-suave)]">
                Os horários regulares de visitação da Igreja Matriz estão sendo
                confirmados com a secretaria paroquial.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-borda)]">
                {visitEntries.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {WEEKDAY_LABELS[entry.weekday]}
                    </span>
                    <span className="font-bold text-[var(--color-tinta)]">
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
          </CardContent>
        </Card>

        {doc.content}
      </MdxPageLayout>
    </>
  );
}
