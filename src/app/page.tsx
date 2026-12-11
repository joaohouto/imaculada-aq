import Link from "next/link";
import { CalendarBlankIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { resolveSchedule } from "@/domain/schedule/resolve-schedule";
import { isValidCivilDate, toParishCivilDate } from "@/domain/time/civil-date";
import { buildCatholicChurchJsonLd } from "@/lib/seo";
import { getPublicLivestreamContext } from "@/server/services/livestream-service";
import { getPublicScheduleBundle } from "@/server/services/schedule-service";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { ArchFrame } from "@/ui/arch-frame";
import { LivestreamSection } from "@/ui/livestream/livestream-section";
import { ScheduleToday } from "@/ui/schedule/schedule-today";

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

  const [settings, scheduleBundle, livestreamContext] = await Promise.all([
    getPublicSiteSettings(),
    getPublicScheduleBundle(),
    getPublicLivestreamContext(now),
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="space-y-5 md:col-span-7">
            <h1 className="text-3xl font-semibold uppercase tracking-wide sm:text-4xl">
              {settings.officialName}
            </h1>
            <p className="max-w-[68ch] text-lg text-[var(--color-tinta)]">
              Aquidauana-MS · Diocese de Jardim. Confira os horários de missas,
              confissões e secretaria, acompanhe a transmissão ao vivo e entre
              em contato conosco.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/horarios"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-5 py-2.5 text-base font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
              >
                <ClockIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Ver todos os horários
              </Link>
              <Link
                href="/transmissao"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] px-5 py-2.5 text-base font-semibold text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
              >
                <CalendarBlankIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Transmissão ao vivo
              </Link>
            </div>
          </div>

          <div className="flex justify-center md:col-span-5">
            <ArchFrame className="h-72 w-56 sm:h-80 sm:w-64">
              <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--color-azul-profundo)] p-6 text-center text-[var(--color-branco)]">
                <span className="font-[family-name:var(--font-accent)] text-2xl text-[var(--color-ouro-claro)]">
                  Venha rezar conosco
                </span>
                <span className="mt-2 text-sm text-[var(--color-branco)]">
                  Matriz de Aquidauana
                </span>
              </div>
            </ArchFrame>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ScheduleToday
              date={today}
              items={todayItems}
              communityNames={communityNames}
            />
          </div>
          <div className="lg:col-span-5">
            <LivestreamSection
              summary={livestreamContext.summary}
              youtubeChannelId={livestreamContext.youtubeChannelId}
              youtubeChannelUrl={livestreamContext.youtubeChannelUrl}
            />
          </div>
        </div>
      </section>
    </>
  );
}
