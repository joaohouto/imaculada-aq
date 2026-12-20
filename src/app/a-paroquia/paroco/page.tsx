import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ClergyRole } from "@/domain/enums";
import { getPublicClergyDirectory } from "@/server/services/clergy-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Párocos e Clero",
  description:
    "Pároco atual, equipe sacerdotal e histórico de padres que serviram à Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

const ROLE_LABELS: Record<ClergyRole, string> = {
  parish_priest: "Pároco",
  parochial_vicar: "Vigário paroquial",
  deacon: "Diácono",
};

export default async function ParocoPage() {
  const directory = await getPublicClergyDirectory();

  return (
    <MdxPageLayout
      title="Párocos e Clero"
      subtitle="A paróquia é conduzida pelos Missionários Redentoristas (C.Ss.R.) na Diocese de Jardim."
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "A Paróquia" },
        { label: "Párocos" },
      ]}
    >
      <div className="space-y-10">
        <section aria-labelledby="sec-paroco-atual" className="space-y-4">
          <h2
            id="sec-paroco-atual"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Em exercício
          </h2>

          {directory.currentParishPriests.length === 0 &&
          directory.currentTeam.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-base text-[var(--color-tinta-suave)]">
                O cadastro atualizado do pároco e da equipe sacerdotal está em
                confirmação junto à secretaria paroquial.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ...directory.currentParishPriests,
                ...directory.currentTeam,
              ].map(({ clergy, assignment }) => (
                <Card key={assignment.id}>
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      {clergy.photoPublicId &&
                        clergy.photoPublicId.startsWith("https://") && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={clergy.photoPublicId}
                            alt={`Foto de ${clergy.name}`}
                            className="size-16 shrink-0 rounded-none border-2 border-[var(--color-dourado)] object-cover"
                          />
                        )}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">
                            {ROLE_LABELS[assignment.role]}
                          </Badge>
                          {clergy.congregation && (
                            <Badge variant="outline">
                              {clergy.congregation}
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                          {clergy.name}
                        </CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-base">
                    {clergy.bio && <p>{clergy.bio}</p>}
                    {assignment.startDate && (
                      <p className="text-sm text-[var(--color-tinta-suave)]">
                        Desde {assignment.startDate.slice(0, 4)}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {directory.history.length > 0 && (
          <section aria-labelledby="sec-historico-clero" className="space-y-4">
            <h2
              id="sec-historico-clero"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Histórico de padres e diáconos
            </h2>
            <ul className="divide-y divide-[var(--color-borda)] rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-5">
              {directory.history.map(({ clergy, assignment }) => (
                <li
                  key={assignment.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-4"
                >
                  <div>
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {clergy.name}
                    </span>
                    <span className="ml-2 text-sm text-[var(--color-tinta-suave)]">
                      · {ROLE_LABELS[assignment.role]}
                    </span>
                  </div>
                  <span className="text-sm text-[var(--color-tinta-suave)]">
                    {assignment.startDate.slice(0, 4)} –{" "}
                    {assignment.endDate?.slice(0, 4)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </MdxPageLayout>
  );
}
