import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowSquareOutIcon,
  CameraIcon,
  InfoIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCivilDateLongPtBr } from "@/domain/time/civil-date";
import { listPublicAlbums } from "@/server/services/album-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fotos e Álbuns",
  description:
    "Acervo fotográfico das celebrações e eventos da Paróquia Nossa Senhora da Imaculada Conceição, organizado pela Pascom.",
};

const PROVIDER_LABELS = {
  google_drive: "Google Drive",
  google_photos: "Google Fotos",
  onedrive: "OneDrive",
} as const;

function buildFilterHref(
  params: { ano?: string; q?: string },
  page: number,
): string {
  const query = new URLSearchParams();
  if (params.ano) query.set("ano", params.ano);
  if (params.q) query.set("q", params.q);
  query.set("pagina", String(page));
  return `/fotos?${query.toString()}`;
}

export default async function FotosPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ano?: string; q?: string; pagina?: string }>;
}) {
  const params = await searchParams;
  const pageNum = Math.max(1, Number(params.pagina ?? "1") || 1);

  const albumPage = await listPublicAlbums({
    ...(params.ano ? { year: params.ano } : {}),
    ...(params.q ? { query: params.q } : {}),
    page: pageNum,
    pageSize: 12,
  });

  return (
    <MdxPageLayout
      title="Fotos e Álbuns"
      subtitle="Acervo fotográfico organizado pela Pastoral da Comunicação (Pascom). Ao clicar em um álbum, a pasta abre diretamente em nova aba."
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Fotos" }]}
    >
      <div className="space-y-8">
        <form
          method="get"
          className="grid items-end gap-4 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4 sm:grid-cols-12"
        >
          <div className="space-y-1.5 sm:col-span-4">
            <Label htmlFor="filter-year">Ano</Label>
            <select
              id="filter-year"
              name="ano"
              defaultValue={params.ano ?? ""}
              className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
            >
              <option value="">Todos os anos</option>
              {albumPage.availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-5">
            <Label htmlFor="filter-q">Buscar por título ou tema</Label>
            <Input
              id="filter-q"
              name="q"
              defaultValue={params.q ?? ""}
              placeholder="Ex.: Novena, Crisma, Matriz..."
              className="min-h-11 bg-[var(--color-branco)]"
            />
          </div>

          <div className="flex gap-2 sm:col-span-3">
            <Button type="submit">Filtrar</Button>
            {(params.ano || params.q) && (
              <Link
                href="/fotos"
                className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
              >
                Limpar
              </Link>
            )}
          </div>
        </form>

        {albumPage.items.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-base text-[var(--color-tinta-suave)]">
              Nenhum álbum encontrado para os filtros informados. Experimente
              limpar os filtros ou acompanhar nossas{" "}
              <Link
                href="/noticias"
                className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                notícias recentes
              </Link>
              .
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {albumPage.items.map((album) => (
              <Card key={album.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">
                      {PROVIDER_LABELS[album.provider]}
                    </Badge>
                    <Badge variant="outline">{album.date.slice(0, 4)}</Badge>
                  </div>
                  <CardTitle className="flex items-start gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                    <CameraIcon
                      aria-hidden="true"
                      weight="bold"
                      className="mt-1 size-5 shrink-0"
                    />
                    {album.title}
                  </CardTitle>
                  <CardDescription className="capitalize text-[var(--color-tinta-suave)]">
                    {formatCivilDateLongPtBr(album.date)}
                    {album.photographers.length > 0
                      ? ` · Fotos: ${album.photographers.join(", ")}`
                      : ""}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  {album.containsMinors && (
                    <p className="flex items-start gap-2 rounded-[var(--radius-field)] bg-[var(--color-pedra)] p-2.5 text-xs text-[var(--color-tinta)]">
                      <InfoIcon
                        aria-hidden="true"
                        weight="bold"
                        className="mt-0.5 size-4 shrink-0 text-[var(--color-azul-mariano)]"
                      />
                      <span>
                        Uso respeitoso de imagem: evite republicar fotos com
                        crianças sem autorização dos responsáveis. Veja nossa{" "}
                        <Link
                          href="/privacidade"
                          className="font-semibold underline"
                        >
                          Política de Privacidade
                        </Link>
                        .
                      </span>
                    </p>
                  )}

                  <a
                    href={album.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-5 py-2.5 text-base font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
                  >
                    Abrir álbum no {PROVIDER_LABELS[album.provider]}
                    <ArrowSquareOutIcon
                      aria-hidden="true"
                      weight="bold"
                      className="size-4"
                    />
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {albumPage.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            {albumPage.page > 1 ? (
              <Link
                href={buildFilterHref(params, albumPage.page - 1)}
                className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 py-2 font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                Página anterior
              </Link>
            ) : (
              <span />
            )}

            <span className="text-sm text-[var(--color-tinta-suave)]">
              Página {albumPage.page} de {albumPage.totalPages}
            </span>

            {albumPage.page < albumPage.totalPages ? (
              <Link
                href={buildFilterHref(params, albumPage.page + 1)}
                className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 py-2 font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                Próxima página
              </Link>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>
    </MdxPageLayout>
  );
}
