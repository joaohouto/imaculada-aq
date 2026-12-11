import type { Metadata } from "next";
import { loadMdxDocument } from "@/lib/mdx";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export async function generateMetadata(): Promise<Metadata> {
  const doc = await loadMdxDocument("historia.mdx");
  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
  };
}

export default async function HistoriaPage() {
  const doc = await loadMdxDocument("historia.mdx");

  return (
    <MdxPageLayout
      title={doc.frontmatter.title}
      subtitle={doc.frontmatter.subtitle}
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "A Paróquia" },
        { label: "História" },
      ]}
    >
      {doc.content}
    </MdxPageLayout>
  );
}
