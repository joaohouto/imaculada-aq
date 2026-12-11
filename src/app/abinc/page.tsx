import type { Metadata } from "next";
import { loadMdxDocument } from "@/lib/mdx";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export async function generateMetadata(): Promise<Metadata> {
  const doc = await loadMdxDocument("abinc.mdx");
  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
  };
}

export default async function AbincPage() {
  const doc = await loadMdxDocument("abinc.mdx");

  return (
    <MdxPageLayout
      title={doc.frontmatter.title}
      subtitle={doc.frontmatter.subtitle}
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "ABINC" }]}
    >
      {doc.content}
    </MdxPageLayout>
  );
}
