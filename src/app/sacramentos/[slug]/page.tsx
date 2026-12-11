import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { loadMdxDocument } from "@/lib/mdx";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const SACRAMENT_SLUGS = [
  "batismo",
  "eucaristia",
  "crisma",
  "confissao",
  "uncao-dos-enfermos",
  "matrimonio",
  "ordem",
  "exequias",
] as const;

type SacramentSlug = (typeof SACRAMENT_SLUGS)[number];

function isValidSacramentSlug(value: string): value is SacramentSlug {
  return (SACRAMENT_SLUGS as readonly string[]).includes(value);
}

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

  const doc = await loadMdxDocument(`sacramentos/${slug}.mdx`);
  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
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

  const doc = await loadMdxDocument(`sacramentos/${slug}.mdx`);

  return (
    <MdxPageLayout
      title={doc.frontmatter.title}
      subtitle={doc.frontmatter.subtitle}
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "Sacramentos", href: "/sacramentos" },
        { label: doc.frontmatter.title },
      ]}
    >
      {doc.content}

      <div className="mt-10 border-t border-[var(--color-borda)] pt-6">
        <Link
          href="/sacramentos"
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
        >
          <ArrowLeftIcon aria-hidden="true" weight="light" className="size-4" />
          Voltar para todos os sacramentos
        </Link>
      </div>
    </MdxPageLayout>
  );
}
