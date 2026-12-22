import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenIcon,
  BroadcastIcon,
  CameraIcon,
  CaretDownIcon,
  ClockIcon,
  CompassIcon,
  HandHeartIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getLiturgicalDay } from "@/domain/liturgy/resolve";
import {
  findNextScheduledDay,
  resolveSchedule,
} from "@/domain/schedule/resolve-schedule";
import { isValidCivilDate, toParishCivilDate } from "@/domain/time/civil-date";
import { buildCatholicChurchJsonLd } from "@/lib/seo";
import { listActiveBanners } from "@/server/services/banner-link-service";
import { getPublicLivestreamContext } from "@/server/services/livestream-service";
import { listPublicPosts } from "@/server/services/post-service";
import { getPublicScheduleBundle } from "@/server/services/schedule-service";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { LivestreamSection } from "@/ui/livestream/livestream-section";
import { OptimizedImage } from "@/ui/optimized-image";
import { ScheduleToday } from "@/ui/schedule/schedule-today";
import { SiteBanner } from "@/ui/site-banner";

export const dynamic = "force-dynamic";

function resolveHomeClock(params: { data?: string; agora?: string }): {
  now: Date;
  today: string;
} {
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.E2E_FAKE_AUTH === "true"
  ) {
    if (params.agora) {
      const parsed = new Date(params.agora);
      if (!Number.isNaN(parsed.getTime())) {
        return { now: parsed, today: toParishCivilDate(parsed) };
      }
    }
    if (params.data && isValidCivilDate(params.data)) {
      return {
        now: new Date(`${params.data}T15:00:00.000-04:00`),
        today: params.data,
      };
    }
  }
  const now = new Date();
  return { now, today: toParishCivilDate(now) };
}

export default async function HomePage({
  searchParams,
}: {
  readonly searchParams: Promise<{ data?: string; agora?: string }>;
}) {
  const params = await searchParams;
  const { now, today } = resolveHomeClock(params);

  const [settings, banners, scheduleBundle, livestreamContext, latestPosts] =
    await Promise.all([
      getPublicSiteSettings(),
      listActiveBanners(today),
      getPublicScheduleBundle(),
      getPublicLivestreamContext(now),
      listPublicPosts({ limit: 3 }),
    ]);

  const jsonLd = buildCatholicChurchJsonLd(settings);
  const communityNames = new Map(
    scheduleBundle.communities.map((c) => [c.id, c.name] as const),
  );
  const todayItems = resolveSchedule(
    today,
    scheduleBundle.entries,
    scheduleBundle.exceptions,
  );
  const liturgicalToday = getLiturgicalDay(today);
  const nextScheduledDay =
    todayItems.length === 0
      ? findNextScheduledDay(
          today,
          scheduleBundle.entries,
          scheduleBundle.exceptions,
        )
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero focado na imagem/vídeo com texto discreto no canto inferior direito */}
      <section
        data-surface="dark"
        className="relative flex min-h-[65svh] w-full items-end overflow-hidden bg-black text-[var(--color-branco)] sm:min-h-[82svh] lg:min-h-[92svh]"
      >
        <Image
          src="/matriz.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="100vw"
          quality={75}
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[var(--color-azul-profundo)]/55 via-transparent to-[var(--color-azul-profundo)]/75"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl items-end justify-start px-4 pt-24 pb-8 sm:px-6 sm:pb-10">
          <div className="max-w-md text-left">
            <h1 className="hero-title-enter font-[family-name:var(--font-title)] text-base leading-snug font-semibold uppercase tracking-[0.04em] text-[var(--color-branco)] drop-shadow-[0_2px_10px_rgba(10,42,102,0.75)] sm:text-2xl">
              {settings.officialName}
            </h1>
            <p className="hero-subtitle-enter mt-1 text-xs font-medium tracking-wide text-[var(--color-ouro-claro)] drop-shadow-[0_1px_6px_rgba(10,42,102,0.85)] sm:text-sm">
              Aquidauana-MS · Diocese de Jardim
            </p>
          </div>
        </div>
      </section>

      {/* 1. Aviso ativo no período */}
      <SiteBanner banners={banners} />

      <div
        id="hoje-na-paroquia"
        className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6"
      >
        {/* 2. Hoje + Transmissão */}
        <section
          aria-label="Horários de hoje e transmissão"
          className="grid gap-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <ScheduleToday
              date={today}
              items={todayItems}
              communityNames={communityNames}
              nextDay={nextScheduledDay}
              liturgicalDay={liturgicalToday}
            />
          </div>
          <div className="lg:col-span-7">
            <LivestreamSection
              summary={livestreamContext.summary}
              activeLive={livestreamContext.activeLive}
              youtubeChannelId={livestreamContext.youtubeChannelId}
              youtubeChannelUrl={livestreamContext.youtubeChannelUrl}
              facebookLiveUrl={livestreamContext.facebookLiveUrl}
            />
          </div>
        </section>

        {/* 3. Atalhos */}
        <section aria-label="Acesso rápido" className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            <Link
              href="/horarios"
              className="quick-link-card flex min-h-24 min-w-0 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-3.5 transition-[background-color,border-color,scale] duration-[140ms] ease-[var(--ease-out)] hover:bg-[var(--color-branco)] active:scale-[0.98] sm:p-5"
            >
              <ClockIcon
                aria-hidden="true"
                weight="light"
                className="quick-link-icon size-5 text-[var(--color-azul-mariano)] sm:size-6"
              />
              <span className="mt-3 break-words font-[family-name:var(--font-title)] text-sm leading-snug font-semibold text-[var(--color-azul-profundo)] sm:text-lg">
                Horários de missas
              </span>
            </Link>

            <Link
              href="/transmissao"
              className="quick-link-card flex min-h-24 min-w-0 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-3.5 transition-[background-color,border-color,scale] duration-[140ms] ease-[var(--ease-out)] hover:bg-[var(--color-branco)] active:scale-[0.98] sm:p-5"
            >
              <BroadcastIcon
                aria-hidden="true"
                weight="light"
                className="quick-link-icon size-5 text-[var(--color-azul-mariano)] sm:size-6"
              />
              <span className="mt-3 break-words font-[family-name:var(--font-title)] text-sm leading-snug font-semibold text-[var(--color-azul-profundo)] sm:text-lg">
                Transmissão ao vivo
              </span>
            </Link>

            <Link
              href="/tour-360"
              className="quick-link-card flex min-h-24 min-w-0 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-3.5 transition-[background-color,border-color,scale] duration-[140ms] ease-[var(--ease-out)] hover:bg-[var(--color-branco)] active:scale-[0.98] sm:p-5"
            >
              <CompassIcon
                aria-hidden="true"
                weight="light"
                className="quick-link-icon size-5 text-[var(--color-azul-mariano)] sm:size-6"
              />
              <span className="mt-3 break-words font-[family-name:var(--font-title)] text-sm leading-snug font-semibold text-[var(--color-azul-profundo)] sm:text-lg">
                Tour 360°
              </span>
            </Link>

            <Link
              href="/sacramentos"
              className="quick-link-card flex min-h-24 min-w-0 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-3.5 transition-[background-color,border-color,scale] duration-[140ms] ease-[var(--ease-out)] hover:bg-[var(--color-branco)] active:scale-[0.98] sm:p-5"
            >
              <BookOpenIcon
                aria-hidden="true"
                weight="light"
                className="quick-link-icon size-5 text-[var(--color-azul-mariano)] sm:size-6"
              />
              <span className="mt-3 break-words font-[family-name:var(--font-title)] text-sm leading-snug font-semibold text-[var(--color-azul-profundo)] sm:text-lg">
                Sacramentos
              </span>
            </Link>

            <Link
              href="/abimc"
              className="quick-link-card flex min-h-24 min-w-0 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-3.5 transition-[background-color,border-color,scale] duration-[140ms] ease-[var(--ease-out)] hover:bg-[var(--color-branco)] active:scale-[0.98] sm:p-5"
            >
              <HandHeartIcon
                aria-hidden="true"
                weight="light"
                className="quick-link-icon size-5 text-[var(--color-azul-mariano)] sm:size-6"
              />
              <span className="mt-3 break-words font-[family-name:var(--font-title)] text-sm leading-snug font-semibold text-[var(--color-azul-profundo)] sm:text-lg">
                ABIMC · Doações
              </span>
            </Link>

            <Link
              href="/fotos"
              className="quick-link-card flex min-h-24 min-w-0 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-3.5 transition-[background-color,border-color,scale] duration-[140ms] ease-[var(--ease-out)] hover:bg-[var(--color-branco)] active:scale-[0.98] sm:p-5"
            >
              <CameraIcon
                aria-hidden="true"
                weight="light"
                className="quick-link-icon size-5 text-[var(--color-azul-mariano)] sm:size-6"
              />
              <span className="mt-3 break-words font-[family-name:var(--font-title)] text-sm leading-snug font-semibold text-[var(--color-azul-profundo)] sm:text-lg">
                Galeria de fotos
              </span>
            </Link>
          </div>
        </section>

        {/* 4. Últimas notícias */}
        <section aria-labelledby="home-noticias" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="home-noticias"
              className="font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-azul-profundo)] sm:text-2xl"
            >
              Últimas notícias
            </h2>
            <Link
              href="/noticias"
              className="group inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              Ver todas as notícias
              <ArrowRightIcon
                aria-hidden="true"
                weight="light"
                className="arrow-nudge size-4"
              />
            </Link>
          </div>

          {latestPosts.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-base text-[var(--color-tinta-suave)]">
                Em breve publicaremos as novidades das pastorais e comunicados
                da paróquia.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-3">
              {latestPosts.map((post) => (
                <Card key={post.id} className="flex flex-col justify-between">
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
                        width={700}
                        className="aspect-[16/9] w-full"
                      />
                    </Link>
                    <CardHeader>
                      <CardTitle className="font-[family-name:var(--font-title)] text-lg leading-snug text-[var(--color-azul-profundo)] sm:text-xl">
                        <Link
                          href={`/noticias/${post.slug}`}
                          className="transition-colors hover:text-[var(--color-azul-mariano)]"
                        >
                          {post.title}
                        </Link>
                      </CardTitle>
                      <CardDescription className="text-sm text-[var(--color-tinta)] sm:text-base">
                        {post.summary}
                      </CardDescription>
                    </CardHeader>
                  </div>
                  <CardContent>
                    <Link
                      href={`/noticias/${post.slug}`}
                      className="group inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                    >
                      Ler notícia
                      <ArrowRightIcon
                        aria-hidden="true"
                        weight="light"
                        className="arrow-nudge size-4"
                      />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
