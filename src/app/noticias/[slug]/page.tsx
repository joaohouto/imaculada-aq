import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import type { PostCategory } from "@/domain/enums";
import { buildArticleJsonLd } from "@/lib/seo";
import { getPublicPostBySlug } from "@/server/services/post-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { OptimizedImage } from "@/ui/optimized-image";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<PostCategory, string> = {
  news: "Notícia",
  notice: "Aviso",
  abimc: "ABIMC",
  liturgy: "Liturgia",
  other: "Outros",
};

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicPostBySlug(slug);
  if (!post) {
    return { title: "Notícia não encontrada" };
  }
  const ogImage =
    post.coverPublicId && post.coverPublicId.startsWith("https://")
      ? {
          url: post.coverPublicId,
          width: 1280,
          height: 720,
          alt: post.coverAlt ?? post.title,
        }
      : {
          url: "/og.jpg",
          width: 1200,
          height: 630,
          alt: "Paróquia Nossa Senhora da Imaculada Conceição — Aquidauana-MS",
        };

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      publishedTime: post.publishedAt?.toISOString(),
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImage.url],
    },
  };
}

export default async function NoticiaDetailPage({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublicPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const jsonLd = buildArticleJsonLd(post);
  const formattedDate = post.publishedAt
    ? new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Campo_Grande",
        dateStyle: "long",
      }).format(post.publishedAt)
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MdxPageLayout
        title={post.title}
        subtitle={post.summary}
        breadcrumbs={[
          { label: "Início", href: "/" },
          { label: "Notícias", href: "/noticias" },
          { label: post.title },
        ]}
      >
        <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-[var(--color-tinta-suave)]">
          <Badge variant="secondary">{CATEGORY_LABELS[post.category]}</Badge>
          {formattedDate && (
            <time dateTime={post.publishedAt?.toISOString()}>
              Publicado em {formattedDate}
            </time>
          )}
        </div>

        {post.coverPublicId && post.coverPublicId.startsWith("https://") && (
          <figure className="mb-8 overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-borda)]">
            <OptimizedImage
              src={post.coverPublicId}
              alt={post.title}
              width={1200}
              priority
              className="aspect-[16/9] max-h-[420px] w-full"
            />
          </figure>
        )}

        {/* bodyHtml é obrigatoriamente sanitizado por sanitizePostHtml() na gravação */}
        <div
          className="max-w-[68ch] space-y-4 text-lg leading-relaxed text-[var(--color-tinta)] [&_a]:font-semibold [&_a]:text-[var(--color-azul-mariano)] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--color-dourado)] [&_blockquote]:pl-4 [&_h2]:mt-8 [&_h2]:font-[family-name:var(--font-title)] [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[var(--color-azul-profundo)] [&_ul]:list-disc [&_ul]:pl-6"
          dangerouslySetInnerHTML={{ __html: post.bodyHtml }}
        />

        <div className="mt-10 border-t border-[var(--color-borda)] pt-6">
          <Link
            href="/noticias"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
          >
            <ArrowLeftIcon
              aria-hidden="true"
              weight="light"
              className="size-4"
            />
            Voltar para todas as notícias
          </Link>
        </div>
      </MdxPageLayout>
    </>
  );
}
