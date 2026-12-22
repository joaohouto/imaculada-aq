import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, MapPinIcon } from "@phosphor-icons/react/dist/ssr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { resolveSchedule } from "@/domain/schedule/resolve-schedule";
import {
  formatTimeSlotsPtBr,
  toParishCivilDate,
} from "@/domain/time/civil-date";
import { getPublicCommunityBySlug } from "@/server/services/community-service";
import { getPublicScheduleBundle } from "@/server/services/schedule-service";
import { CommunitiesMap } from "@/ui/communities/communities-map";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { OptimizedImage } from "@/ui/optimized-image";
import { ScheduleToday } from "@/ui/schedule/schedule-today";

export const dynamic = "force-dynamic";

const WEEKDAY_LABELS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const community = await getPublicCommunityBySlug(slug);
  if (!community) return { title: "Comunidade não encontrada" };
  return {
    title: community.name,
    description: `Endereço e horários de celebração da ${community.name} em Aquidauana-MS.`,
  };
}

export default async function ComunidadeDetailPage({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [community, scheduleBundle] = await Promise.all([
    getPublicCommunityBySlug(slug),
    getPublicScheduleBundle(),
  ]);

  if (!community) notFound();

  const today = toParishCivilDate(new Date());
  const communityEntries = scheduleBundle.entries.filter(
    (e) => e.communityId === community.id,
  );
  const communityExceptions = scheduleBundle.exceptions.filter(
    (ex) => !ex.scope.communityId || ex.scope.communityId === community.id,
  );
  const todayItems = resolveSchedule(
    today,
    communityEntries,
    communityExceptions,
  );
  const communityNames = new Map([[community.id, community.name]]);
  const hasValidGeo =
    Boolean(community.geo) &&
    Number.isFinite(community.geo?.lat) &&
    Number.isFinite(community.geo?.lng);
  const mapUrl =
    hasValidGeo && community.geo
      ? `https://www.google.com/maps/search/?api=1&query=${community.geo.lat},${community.geo.lng}`
      : undefined;

  return (
    <MdxPageLayout
      title={community.name}
      subtitle={community.address || "Endereço a confirmar"}
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "Comunidades", href: "/comunidades" },
        { label: community.name },
      ]}
    >
      <div className="space-y-8">
        {community.photoUrl && (
          <OptimizedImage
            src={community.photoUrl}
            alt={community.name}
            width={1100}
            priority
            className="aspect-[16/9] w-full max-w-2xl rounded-[var(--radius-card)] border border-[var(--color-borda)]"
          />
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
              <MapPinIcon
                aria-hidden="true"
                weight="light"
                className="size-5"
              />
              Endereço e localização
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-base">
            <p>{community.address || "Endereço a confirmar."}</p>
            {mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Abrir no Google Maps
              </a>
            )}
          </CardContent>
        </Card>

        <ScheduleToday
          date={today}
          items={todayItems}
          communityNames={communityNames}
        />

        {communityEntries.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                Horários regulares
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-[var(--color-borda)]">
                {communityEntries.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {WEEKDAY_LABELS[entry.weekday]}
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatTimeSlotsPtBr(entry.slots)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {hasValidGeo && community.geo && (
          <section
            aria-labelledby="mapa-comunidade-titulo"
            className="space-y-4"
          >
            <h2
              id="mapa-comunidade-titulo"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Localização no mapa
            </h2>
            <CommunitiesMap
              communities={[
                {
                  id: community.id,
                  name: community.name,
                  slug: community.slug,
                  ...(community.address ? { address: community.address } : {}),
                  lat: community.geo.lat,
                  lng: community.geo.lng,
                },
              ]}
              hideDetailLink
              mapHeightClassName="h-[320px] w-full sm:h-[380px]"
            />
          </section>
        )}

        <div className="border-t border-[var(--color-borda)] pt-6">
          <Link
            href="/comunidades"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
          >
            <ArrowLeftIcon
              aria-hidden="true"
              weight="light"
              className="size-4"
            />
            Voltar para comunidades
          </Link>
        </div>
      </div>
    </MdxPageLayout>
  );
}
