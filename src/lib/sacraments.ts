import fs from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { compileMDX } from "next-mdx-remote/rsc";
import {
  SACRAMENT_SLUGS,
  sacramentFrontmatterSchema,
  type SacramentFrontmatter,
  type SacramentSlug,
} from "@/domain/sacraments/schema";
import { mdxComponents } from "@/ui/content/mdx-components";

const SACRAMENTS_DIR = path.resolve(process.cwd(), "src/content/sacramentos");

export interface LoadedSacramentPage {
  readonly data: SacramentFrontmatter;
  readonly content: ReactElement;
  readonly rawSource: string;
}

export async function loadSacramentPage(
  slug: SacramentSlug,
): Promise<LoadedSacramentPage> {
  const fullPath = path.join(SACRAMENTS_DIR, `${slug}.mdx`);
  const source = fs.readFileSync(fullPath, "utf8");

  const { content, frontmatter } = await compileMDX({
    source,
    components: mdxComponents,
    options: { parseFrontmatter: true },
  });

  const parsed = sacramentFrontmatterSchema.parse(frontmatter);

  if (
    parsed.status === "reviewed" &&
    (source.includes("TODO(conteudo)") || source.includes("<ContentPending"))
  ) {
    throw new Error(
      `Sacramento "${slug}" está marcado como reviewed, mas contém TODO(conteudo) ou ContentPending.`,
    );
  }

  return {
    data: parsed,
    content,
    rawSource: source,
  };
}

export async function listAllSacramentPages(): Promise<LoadedSacramentPage[]> {
  const loaded = await Promise.all(
    SACRAMENT_SLUGS.map((slug) => loadSacramentPage(slug)),
  );
  return loaded.sort((a, b) => a.data.order - b.data.order);
}

/**
 * Lista todas as páginas de sacramentos ainda em estado `draft` (E13-1).
 */
export async function listDraftSacramentSlugs(): Promise<SacramentSlug[]> {
  const pages = await listAllSacramentPages();
  return pages.filter((p) => p.data.status === "draft").map((p) => p.data.slug);
}

/**
 * Gera dados estruturados FAQPage (schema.org) somente quando a página
 * estiver revisada e possuir perguntas frequentes (E13-6).
 */
export function buildSacramentFaqJsonLd(
  data: SacramentFrontmatter,
): Record<string, unknown> | null {
  if (data.status !== "reviewed" || data.faq.length === 0) {
    return null;
  }
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
