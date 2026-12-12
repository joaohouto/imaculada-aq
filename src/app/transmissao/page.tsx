import type { Metadata } from "next";
import {
  CalendarIcon,
  PlayIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PARISH_TIMEZONE } from "@/domain/time/civil-date";
import { fetchRecentYouTubeVideos } from "@/server/integrations/youtube/rss-reader";
import { getPublicLivestreamContext } from "@/server/services/livestream-service";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { LivestreamSection } from "@/ui/livestream/livestream-section";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Transmissão ao vivo",
  description:
    "Acompanhe a transmissão ao vivo das missas da Paróquia Nossa Senhora da Imaculada Conceição e assista às últimas gravações no YouTube.",
};

function resolveNowForPublic(agoraParam?: string): Date {
  if (
    agoraParam &&
    process.env.NODE_ENV !== "production" &&
    process.env.E2E_FAKE_AUTH === "true"
  ) {
    const parsed = new Date(agoraParam);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

function formatVideoPublishedDate(isoDate: string): string | null {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: PARISH_TIMEZONE,
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export default async function TransmissaoPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ agora?: string }>;
}) {
  const params = await searchParams;
  const now = resolveNowForPublic(params.agora);
  const context = await getPublicLivestreamContext(now);
  const recentVideos = await fetchRecentYouTubeVideos(
    context.youtubeChannelId,
    { limit: 6 },
  );

  return (
    <MdxPageLayout
      title="Transmissão ao vivo"
      subtitle="Acompanhe as celebrações transmitidas diretamente da Igreja Matriz em Aquidauana-MS."
      breadcrumbs={[{ label: "Início", href: "/" }, { label: "Transmissão" }]}
    >
      <div className="space-y-10">
        <LivestreamSection
          summary={context.summary}
          youtubeChannelId={context.youtubeChannelId}
          youtubeChannelUrl={context.youtubeChannelUrl}
        />

        <section aria-labelledby="sec-gravacoes" className="space-y-4">
          <h2
            id="sec-gravacoes"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Últimas gravações
          </h2>

          {recentVideos.length === 0 ? (
            <Card>
              <CardContent className="space-y-3 py-6">
                <p className="text-base text-[var(--color-tinta-suave)]">
                  As gravações recentes estão disponíveis diretamente no canal
                  da paróquia no YouTube.
                </p>
                <a
                  href={context.youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  <YoutubeLogoIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                  Abrir canal no YouTube
                </a>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {recentVideos.map((video) => {
                const publishedLabel = formatVideoPublishedDate(
                  video.publishedAt,
                );
                return (
                  <Card
                    key={video.videoId}
                    className="flex flex-col justify-between transition-shadow duration-200 hover:shadow-md"
                  >
                    <div>
                      <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Assistir no YouTube: ${video.title}`}
                        className="group relative block aspect-video w-full overflow-hidden bg-[var(--color-azul-profundo)]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center bg-[var(--color-azul-profundo)]/20 transition-colors group-hover:bg-[var(--color-azul-profundo)]/35"
                        >
                          <span className="flex size-12 items-center justify-center rounded-full bg-[var(--color-azul-profundo)]/85 text-[var(--color-branco)] shadow-md">
                            <PlayIcon
                              aria-hidden="true"
                              weight="fill"
                              className="ml-0.5 size-5"
                            />
                          </span>
                        </span>
                      </a>
                      <CardHeader>
                        <CardTitle className="text-lg text-[var(--color-azul-profundo)]">
                          {video.title}
                        </CardTitle>
                        {publishedLabel && (
                          <CardDescription className="flex items-center gap-1.5 text-sm text-[var(--color-tinta-suave)]">
                            <CalendarIcon
                              aria-hidden="true"
                              weight="light"
                              className="size-4 shrink-0 text-[var(--color-azul-mariano)]"
                            />
                            <time dateTime={video.publishedAt}>
                              {publishedLabel}
                            </time>
                          </CardDescription>
                        )}
                      </CardHeader>
                    </div>
                    <CardContent>
                      <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                      >
                        <YoutubeLogoIcon
                          aria-hidden="true"
                          weight="light"
                          className="size-5"
                        />
                        Assistir no YouTube
                      </a>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </MdxPageLayout>
  );
}
