import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  FacebookLogoIcon,
  HandHeartIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { loadMdxDocument } from "@/lib/mdx";
import { listPublicPosts } from "@/server/services/post-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { OptimizedImage } from "@/ui/optimized-image";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const doc = await loadMdxDocument("abimc.mdx");
  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
  };
}

export default async function AbimcPage() {
  const [doc, pinnedCampaigns] = await Promise.all([
    loadMdxDocument("abimc.mdx"),
    listPublicPosts({ category: "abimc", pinnedOnly: true, limit: 4 }),
  ]);

  return (
    <MdxPageLayout
      title={doc.frontmatter.title}
      subtitle={doc.frontmatter.subtitle}
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "ABIMC" }]}
    >
      {pinnedCampaigns.length > 0 && (
        <section
          aria-labelledby="sec-campanhas-abimc"
          className="mb-10 space-y-4 rounded-[var(--radius-card)] border-2 border-[var(--color-dourado)] bg-[var(--color-pedra)] p-6"
        >
          <h2
            id="sec-campanhas-abimc"
            className="flex items-center gap-2 font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            <HandHeartIcon
              aria-hidden="true"
              weight="light"
              className="size-6 text-[var(--color-azul-mariano)]"
            />
            Campanhas em destaque
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {pinnedCampaigns.map((post) => (
              <Card key={post.id} className="bg-[var(--color-branco)]">
                {post.coverPublicId &&
                  post.coverPublicId.startsWith("https://") && (
                    <Link
                      href={`/noticias/${post.slug}`}
                      aria-label={`Abrir campanha: ${post.title}`}
                      className="block"
                    >
                      <OptimizedImage
                        src={post.coverPublicId}
                        alt={post.title}
                        width={700}
                        className="aspect-[16/9] w-full"
                      />
                    </Link>
                  )}
                <CardHeader>
                  <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                    {post.title}
                  </CardTitle>
                  <CardDescription className="text-base text-[var(--color-tinta)]">
                    {post.summary}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link
                    href={`/noticias/${post.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    Saiba como participar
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
        </section>
      )}

      {doc.content}

      <div className="mt-8">
        <a
          href="https://www.facebook.com/abimcaquidauana"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-5 py-2.5 text-sm font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
        >
          <FacebookLogoIcon
            aria-hidden="true"
            weight="light"
            className="size-5"
          />
          Facebook da ABIMC
        </a>
      </div>
    </MdxPageLayout>
  );
}
