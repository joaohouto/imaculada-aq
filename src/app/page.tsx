import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenIcon,
  BroadcastIcon,
  CameraIcon,
  CaretDownIcon,
  ChurchIcon,
  ClockIcon,
  HandHeartIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  deriveOccurrenceDisplayStatus,
  findSeriesWithoutFutureEdition,
} from "@/domain/events/event-state";
import { getLiturgicalDay } from "@/domain/liturgy/resolve";
import {
  findNextScheduledDay,
  resolveSchedule,
} from "@/domain/schedule/resolve-schedule";
import {
  formatCivilDateLongPtBr,
  isValidCivilDate,
  toParishCivilDate,
} from "@/domain/time/civil-date";
import { buildCatholicChurchJsonLd } from "@/lib/seo";
import { listActiveBanners } from "@/server/services/banner-link-service";
import { getPublicAgendaBundle } from "@/server/services/event-service";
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

  const [
    settings,
    banners,
    scheduleBundle,
    livestreamContext,
    agendaBundle,
    latestPosts,
  ] = await Promise.all([
    getPublicSiteSettings(),
    listActiveBanners(today),
    getPublicScheduleBundle(),
    getPublicLivestreamContext(now),
    getPublicAgendaBundle(),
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

  // Próximos eventos (3 a 4), completando com séries anuais "data a confirmar"
  const seriesById = new Map(
    agendaBundle.series.map((s) => [s.id, s] as const),
  );
  const upcomingOccurrences = agendaBundle.occurrences
    .filter((o) => {
      const st = deriveOccurrenceDisplayStatus(o, today);
      return (
        (st === "upcoming" || st === "to_confirm") && seriesById.has(o.seriesId)
      );
    })
    .sort((a, b) =>
      (a.startDate ?? "9999-99-99").localeCompare(b.startDate ?? "9999-99-99"),
    )
    .slice(0, 4);

  const pendingAnnual = findSeriesWithoutFutureEdition(
    agendaBundle.series,
    agendaBundle.occurrences,
    today,
  ).slice(0, Math.max(0, 4 - upcomingOccurrences.length));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero responsivo: ~60% da altura no celular para trazer "Hoje" acima da dobra (R1-16) */}
      <section
        data-surface="dark"
        className="relative flex min-h-[60svh] w-full items-center overflow-hidden bg-[var(--color-azul-profundo)] text-[var(--color-branco)] sm:min-h-[82svh] lg:min-h-[92svh]"
      >
        <Image
          src="/foto-area.webp"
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
          className="absolute inset-0 bg-gradient-to-b from-[var(--color-azul-profundo)]/75 via-[var(--color-azul-profundo)]/45 to-[var(--color-azul-profundo)]/85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[var(--color-azul-profundo)]/75 via-[var(--color-azul-profundo)]/35 to-transparent"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 pt-24 pb-12 sm:gap-6 sm:px-6 sm:pt-28 sm:pb-20">
          <span className="font-[family-name:var(--font-accent)] text-4xl text-[var(--color-ouro-claro)] [text-shadow:0_2px_14px_rgba(16,42,82,0.92)] sm:text-7xl">
            Venha rezar conosco
          </span>
          <h1 className="max-w-3xl font-[family-name:var(--font-title)] text-[1.75rem] leading-tight font-semibold uppercase tracking-[0.02em] text-[var(--color-branco)] drop-shadow-[0_2px_12px_rgba(16,42,82,0.5)] text-balance sm:text-5xl">
            {settings.officialName}
          </h1>
          <p className="max-w-[60ch] text-base leading-relaxed text-[var(--color-branco)]/95 sm:text-xl">
            Aquidauana-MS · Diocese de Jardim. Confira os horários de missas,
            confissões e secretaria, acompanhe a transmissão ao vivo e participe
            da vida comunitária.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 sm:pt-2">
            <Link
              href="/horarios"
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-branco)] px-6 py-3 text-base font-semibold text-[var(--color-azul-profundo)] shadow-sm transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] hover:bg-[var(--color-ouro-claro)]"
            >
              <ClockIcon
                aria-hidden="true"
                weight="regular"
                className="size-5"
              />
              Ver todos os horários
            </Link>
            <Link
              href="/transmissao"
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-branco)]/80 bg-[var(--color-azul-profundo)]/45 px-6 py-3 text-base font-semibold text-[var(--color-branco)] backdrop-blur-xs transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] hover:bg-[var(--color-branco)]/15"
            >
              <BroadcastIcon
                aria-hidden="true"
                weight="regular"
                className="size-5"
              />
              Transmissão ao vivo
            </Link>
          </div>
        </div>

        <a
          href="#hoje-na-paroquia"
          aria-label="Rolar para horários de hoje"
          className="absolute bottom-6 left-1/2 z-10 hidden size-11 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--color-branco)]/40 bg-[var(--color-azul-profundo)]/40 text-[var(--color-branco)] backdrop-blur-xs transition-colors hover:bg-[var(--color-branco)]/20 sm:inline-flex"
        >
          <CaretDownIcon
            aria-hidden="true"
            weight="regular"
            className="size-5"
          />
        </a>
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
          <div className="lg:col-span-7">
            <ScheduleToday
              date={today}
              items={todayItems}
              communityNames={communityNames}
              nextDay={nextScheduledDay}
              liturgicalDay={liturgicalToday}
            />
          </div>
          <div className="lg:col-span-5">
            <LivestreamSection
              summary={livestreamContext.summary}
              youtubeChannelId={livestreamContext.youtubeChannelId}
              youtubeChannelUrl={livestreamContext.youtubeChannelUrl}
            />
          </div>
        </section>

        {/* 3. Próximos eventos */}
        <section aria-labelledby="home-eventos" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="home-eventos"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Próximos eventos
            </h2>
            <Link
              href="/agenda"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              Ver agenda completa
              <ArrowRightIcon
                aria-hidden="true"
                weight="light"
                className="size-4"
              />
            </Link>
          </div>

          {upcomingOccurrences.length === 0 && pendingAnnual.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-base text-[var(--color-tinta-suave)]">
                A agenda anual está sendo atualizada. Fale com a{" "}
                <Link
                  href="/contato"
                  className="font-semibold text-[var(--color-azul-mariano)] underline"
                >
                  secretaria paroquial
                </Link>{" "}
                para mais informações.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {upcomingOccurrences.map((occ) => {
                const series = seriesById.get(occ.seriesId)!;
                return (
                  <Card key={occ.id} className="flex flex-col justify-between">
                    <CardHeader>
                      <div>
                        <Badge variant="secondary">
                          {occ.startDate ? "Confirmado" : "Data a confirmar"}
                        </Badge>
                      </div>
                      <CardTitle className="font-[family-name:var(--font-title)] text-lg text-[var(--color-azul-profundo)]">
                        {series.name} {occ.year}
                      </CardTitle>
                      <CardDescription className="first-letter:uppercase">
                        {occ.startDate
                          ? formatCivilDateLongPtBr(occ.startDate)
                          : "Data a confirmar"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Link
                        href={`/agenda/${series.slug}/${occ.year}`}
                        className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                      >
                        Ver detalhes
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}

              {pendingAnnual.map((series) => (
                <Card key={series.id}>
                  <CardHeader>
                    <div>
                      <Badge variant="outline">Data a confirmar</Badge>
                    </div>
                    <CardTitle className="font-[family-name:var(--font-title)] text-lg text-[var(--color-azul-profundo)]">
                      {series.name}
                    </CardTitle>
                    {series.typicalMonth && (
                      <CardDescription>
                        Costuma ocorrer em {series.typicalMonth}
                      </CardDescription>
                    )}
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* 4. Últimas notícias */}
        <section aria-labelledby="home-noticias" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="home-noticias"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Últimas notícias
            </h2>
            <Link
              href="/noticias"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
            >
              Ver todas as notícias
              <ArrowRightIcon
                aria-hidden="true"
                weight="light"
                className="size-4"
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
                            : "/foto-area.webp"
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
                      <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                        {post.title}
                      </CardTitle>
                      <CardDescription className="text-base text-[var(--color-tinta)]">
                        {post.summary}
                      </CardDescription>
                    </CardHeader>
                  </div>
                  <CardContent>
                    <Link
                      href={`/noticias/${post.slug}`}
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                    >
                      Ler notícia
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
        </section>

        {/* 5. Atalhos */}
        <section aria-labelledby="home-atalhos" className="space-y-5">
          <h2
            id="home-atalhos"
            className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
          >
            Acesso rápido
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/sacramentos"
              className="flex min-h-24 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-5 transition-colors hover:bg-[var(--color-branco)]"
            >
              <BookOpenIcon
                aria-hidden="true"
                weight="light"
                className="size-6 text-[var(--color-azul-mariano)]"
              />
              <span className="mt-3 font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)]">
                Sacramentos
              </span>
            </Link>

            <Link
              href="/a-paroquia/matriz"
              className="flex min-h-24 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-5 transition-colors hover:bg-[var(--color-branco)]"
            >
              <ChurchIcon
                aria-hidden="true"
                weight="light"
                className="size-6 text-[var(--color-azul-mariano)]"
              />
              <span className="mt-3 font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)]">
                Visite a Matriz
              </span>
            </Link>

            <Link
              href="/abimc"
              className="flex min-h-24 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-5 transition-colors hover:bg-[var(--color-branco)]"
            >
              <HandHeartIcon
                aria-hidden="true"
                weight="light"
                className="size-6 text-[var(--color-azul-mariano)]"
              />
              <span className="mt-3 font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)]">
                ABIMC · Doações
              </span>
            </Link>

            <Link
              href="/fotos"
              className="flex min-h-24 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-5 transition-colors hover:bg-[var(--color-branco)]"
            >
              <CameraIcon
                aria-hidden="true"
                weight="light"
                className="size-6 text-[var(--color-azul-mariano)]"
              />
              <span className="mt-3 font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)]">
                Fotos recentes
              </span>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
