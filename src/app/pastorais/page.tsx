import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PastoralKind } from "@/domain/enums";
import { listPublicPastorals } from "@/server/services/pastoral-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { OptimizedImage } from "@/ui/optimized-image";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pastorais, Movimentos e Serviços",
  description:
    "Conheça as pastorais, movimentos e serviços da Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

const KIND_LABELS: Record<PastoralKind, string> = {
  pastoral: "Pastoral",
  movement: "Movimento",
  service: "Serviço",
};

export default async function PastoraisPage() {
  const pastorals = await listPublicPastorals();

  return (
    <MdxPageLayout
      title="Pastorais, Movimentos e Serviços"
      subtitle="Descubra como participar e servir na vida comunitária da paróquia."
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "A Paróquia" },
        { label: "Pastorais" },
      ]}
    >
      {pastorals.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-base text-[var(--color-tinta-suave)]">
            As pastorais, movimentos e serviços estão sendo cadastrados pela
            equipe paroquial. Para participar, fale com a{" "}
            <Link
              href="/contato"
              className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              secretaria paroquial
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {pastorals.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between">
              <div>
                {item.photoUrl && (
                  <Link
                    href={`/pastorais/${item.slug}`}
                    aria-label={`Abrir pastoral: ${item.name}`}
                    className="block"
                  >
                    <OptimizedImage
                      src={item.photoUrl}
                      alt={item.name}
                      width={700}
                      className="aspect-[16/9] w-full"
                    />
                  </Link>
                )}
                <CardHeader>
                  <div>
                    <Badge variant="secondary">{KIND_LABELS[item.kind]}</Badge>
                  </div>
                  <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                    {item.name}
                  </CardTitle>
                  {item.description && (
                    <CardDescription className="text-base text-[var(--color-tinta)]">
                      {item.description}
                    </CardDescription>
                  )}
                </CardHeader>
              </div>
              <CardContent>
                <Link
                  href={`/pastorais/${item.slug}`}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  Conhecer mais
                  <ArrowRightIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-4"
                  />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </MdxPageLayout>
  );
}
