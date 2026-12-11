import type { Metadata } from "next";
import { loadMdxDocument } from "@/lib/mdx";
import { buildCatholicChurchJsonLd } from "@/lib/seo";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export async function generateMetadata(): Promise<Metadata> {
  const doc = await loadMdxDocument("matriz.mdx");
  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
  };
}

export default async function MatrizPage() {
  const [doc, settings] = await Promise.all([
    loadMdxDocument("matriz.mdx"),
    getPublicSiteSettings(),
  ]);
  const jsonLd = buildCatholicChurchJsonLd(settings);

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
        {doc.content}
      </MdxPageLayout>
    </>
  );
}
