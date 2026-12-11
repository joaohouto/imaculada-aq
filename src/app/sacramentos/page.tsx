import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listMdxFiles, loadMdxDocument } from "@/lib/mdx";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const metadata: Metadata = {
  title: "Sacramentos e Exéquias",
  description:
    "Orientações sobre Batismo, Eucaristia, Crisma, Confissão, Unção dos Enfermos, Matrimônio, Ordem e Exéquias na Paróquia Nossa Senhora da Imaculada Conceição.",
};

export default async function SacramentosIndexPage() {
  const files = listMdxFiles("sacramentos");
  const docs = await Promise.all(files.map((file) => loadMdxDocument(file)));
  docs.sort(
    (a, b) => (a.frontmatter.order ?? 99) - (b.frontmatter.order ?? 99),
  );

  return (
    <MdxPageLayout
      title="Sacramentos e Exéquias"
      subtitle="Orientações gerais, preparação e como procurar a secretaria paroquial para cada sacramento e para a oração das exéquias."
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "A Paróquia" },
        { label: "Sacramentos" },
      ]}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {docs.map((doc) => (
          <Card key={doc.slug} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                {doc.frontmatter.title}
              </CardTitle>
              {doc.frontmatter.subtitle && (
                <CardDescription className="text-base text-[var(--color-tinta-suave)]">
                  {doc.frontmatter.subtitle}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <Link
                href={`/sacramentos/${doc.slug}`}
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
              >
                Ver orientações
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
    </MdxPageLayout>
  );
}
