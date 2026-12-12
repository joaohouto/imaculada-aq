import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PastoralKind } from "@/domain/enums";
import { getPublicPastoralBySlug } from "@/server/services/pastoral-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { OptimizedImage } from "@/ui/optimized-image";

export const dynamic = "force-dynamic";

const KIND_LABELS: Record<PastoralKind, string> = {
  pastoral: "Pastoral",
  movement: "Movimento",
  service: "Serviço",
};

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pastoral = await getPublicPastoralBySlug(slug);
  if (!pastoral) return { title: "Pastoral não encontrada" };
  return {
    title: pastoral.name,
    description: pastoral.description || pastoral.name,
  };
}

export default async function PastoralDetailPage({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pastoral = await getPublicPastoralBySlug(slug);
  if (!pastoral) notFound();

  return (
    <MdxPageLayout
      title={pastoral.name}
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "Pastorais", href: "/pastorais" },
        { label: pastoral.name },
      ]}
    >
      <div className="space-y-6">
        <Badge variant="secondary">{KIND_LABELS[pastoral.kind]}</Badge>

        {pastoral.photoUrl && (
          <OptimizedImage
            src={pastoral.photoUrl}
            alt={pastoral.name}
            width={1100}
            priority
            className="aspect-[16/9] w-full max-w-2xl rounded-[var(--radius-card)] border border-[var(--color-borda)]"
          />
        )}

        {pastoral.description && (
          <p className="max-w-[68ch] text-lg leading-relaxed text-[var(--color-tinta)]">
            {pastoral.description}
          </p>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
              Como participar
            </CardTitle>
          </CardHeader>
          <CardContent className="text-base text-[var(--color-tinta)]">
            {pastoral.contactConsent && pastoral.publicContact ? (
              <p>
                <strong>Contato:</strong> {pastoral.publicContact}
              </p>
            ) : (
              <p>
                Para informações e participação, procure a{" "}
                <Link
                  href="/contato"
                  className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  secretaria paroquial
                </Link>
                .
              </p>
            )}
          </CardContent>
        </Card>

        <div className="border-t border-[var(--color-borda)] pt-6">
          <Link
            href="/pastorais"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
          >
            <ArrowLeftIcon
              aria-hidden="true"
              weight="light"
              className="size-4"
            />
            Voltar para pastorais
          </Link>
        </div>
      </div>
    </MdxPageLayout>
  );
}
