import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, PushPinIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { POST_CATEGORIES, type PostCategory } from "@/domain/enums";
import { listPublicPosts } from "@/server/services/post-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { OptimizedImage } from "@/ui/optimized-image";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notícias e Avisos",
  description:
    "Últimas notícias, comunicados e campanhas da Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

const CATEGORY_LABELS: Record<PostCategory, string> = {
  news: "Notícia",
  notice: "Aviso",
  abimc: "ABIMC",
  liturgy: "Liturgia",
  other: "Outros",
};

function formatPublishedDate(date?: Date): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Campo_Grande",
    dateStyle: "long",
  }).format(date);
}

export default async function NoticiasPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ categoria?: string }>;
}) {
  const params = await searchParams;
  const selectedCategory = POST_CATEGORIES.includes(
    params.categoria as PostCategory,
  )
    ? (params.categoria as PostCategory)
    : undefined;

  const posts = await listPublicPosts(
    selectedCategory ? { category: selectedCategory } : undefined,
  );

  return (
    <MdxPageLayout
      title="Notícias e Avisos"
      subtitle="Acompanhe as novidades das pastorais, comunicados da secretaria e campanhas da paróquia."
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Notícias" }]}
    >
      <div className="space-y-8">
        <nav
          aria-label="Filtrar notícias por categoria"
          className="flex flex-wrap gap-2"
        >
          <Link
            href="/noticias"
            className={`inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-4 py-2 text-sm font-semibold ${
              !selectedCategory
                ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
            }`}
          >
            Todas
          </Link>
          {POST_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/noticias?categoria=${category}`}
              className={`inline-flex min-h-11 items-center rounded-[var(--radius-pill)] border px-4 py-2 text-sm font-semibold ${
                selectedCategory === category
                  ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                  : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              }`}
            >
              {CATEGORY_LABELS[category]}
            </Link>
          ))}
        </nav>

        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-base text-[var(--color-tinta-suave)]">
              Ainda não há notícias publicadas nesta categoria. Volte em breve
              ou acompanhe a{" "}
              <Link
                href="/calendario"
                className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Calendário
              </Link>
              .
            </CardContent>
          </Card>
        ) : (
          <div className="grid items-start gap-5 sm:grid-cols-2">
            {posts.map((post) => (
              <Card
                key={post.id}
                className="flex flex-col justify-between transition-colors duration-200 hover:border-[var(--color-azul-mariano)]/60"
              >
                <div>
                  <Link
                    href={`/noticias/${post.slug}`}
                    aria-label={`Abrir notícia: ${post.title}`}
                    className="block"
                  >
                    <OptimizedImage
                      src={
                        post.coverPublicId &&
                        post.coverPublicId.startsWith("https://")
                          ? post.coverPublicId
                          : "/matriz.jpg"
                      }
                      alt={
                        post.coverAlt ??
                        `Foto ilustrativa da notícia: ${post.title}`
                      }
                      width={800}
                      className="aspect-[16/9] w-full"
                    />
                  </Link>
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      {post.pinned && (
                        <Badge variant="default" className="gap-1">
                          <PushPinIcon
                            aria-hidden="true"
                            weight="fill"
                            className="size-3"
                          />
                          Fixado
                        </Badge>
                      )}
                      <Badge variant="secondary">
                        {CATEGORY_LABELS[post.category]}
                      </Badge>
                      {post.publishedAt && (
                        <span className="text-xs text-[var(--color-tinta-suave)]">
                          {formatPublishedDate(post.publishedAt)}
                        </span>
                      )}
                    </div>
                    <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                      <Link
                        href={`/noticias/${post.slug}`}
                        className="transition-colors hover:text-[var(--color-azul-mariano)]"
                      >
                        {post.title}
                      </Link>
                    </CardTitle>
                    <CardDescription className="text-base text-[var(--color-tinta)]">
                      {post.summary}
                    </CardDescription>
                  </CardHeader>
                </div>
                <CardContent>
                  <Link
                    href={`/noticias/${post.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                  >
                    Ler notícia completa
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
      </div>
    </MdxPageLayout>
  );
}
