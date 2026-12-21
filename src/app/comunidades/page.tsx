import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, MapPinIcon } from "@phosphor-icons/react/dist/ssr";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listPublicCommunities } from "@/server/services/community-service";
import {
  CommunitiesMap,
  type CommunityMapMarker,
} from "@/ui/communities/communities-map";
import { MdxPageLayout } from "@/ui/content/mdx-page-layout";
import { OptimizedImage } from "@/ui/optimized-image";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Comunidades",
  description:
    "Conheça a Igreja Matriz e as comunidades que integram a Paróquia Nossa Senhora da Imaculada Conceição em Aquidauana-MS.",
};

export default async function ComunidadesPage() {
  const communities = await listPublicCommunities();
  const mapMarkers: CommunityMapMarker[] = communities
    .filter(
      (c): c is typeof c & { geo: { lat: number; lng: number } } =>
        Boolean(c.geo) &&
        Number.isFinite(c.geo?.lat) &&
        Number.isFinite(c.geo?.lng),
    )
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      ...(c.address ? { address: c.address } : {}),
      lat: c.geo.lat,
      lng: c.geo.lng,
    }));

  return (
    <MdxPageLayout
      title="Comunidades"
      subtitle="A Paróquia Nossa Senhora da Imaculada Conceição reúne a Igreja Matriz e as comunidades de Aquidauana."
      breadcrumbs={[
        { label: "Início", href: "/" },
        { label: "A Paróquia" },
        { label: "Comunidades" },
      ]}
    >
      {communities.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-base text-[var(--color-tinta-suave)]">
            A lista completa das comunidades está sendo cadastrada pela
            secretaria paroquial.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {communities.map((community) => (
            <Card key={community.id} className="flex flex-col justify-between">
              <div>
                {community.photoUrl && (
                  <Link
                    href={`/comunidades/${community.slug}`}
                    aria-label={`Abrir comunidade: ${community.name}`}
                    className="block"
                  >
                    <OptimizedImage
                      src={community.photoUrl}
                      alt={community.name}
                      width={700}
                      className="aspect-[16/9] w-full"
                    />
                  </Link>
                )}
                <CardHeader>
                  <CardTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
                    {community.name}
                  </CardTitle>
                  <CardDescription className="flex items-start gap-1.5 text-base text-[var(--color-tinta-suave)]">
                    <MapPinIcon
                      aria-hidden="true"
                      weight="light"
                      className="mt-1 size-4 shrink-0"
                    />
                    <span>{community.address || "Endereço a confirmar"}</span>
                  </CardDescription>
                </CardHeader>
              </div>
              <CardContent>
                <Link
                  href={`/comunidades/${community.slug}`}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                >
                  Ver horários e endereço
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

      {mapMarkers.length > 0 && (
        <section
          aria-labelledby="mapa-comunidades-titulo"
          className="mt-10 space-y-4 border-t border-[var(--color-borda)] pt-8"
        >
          <div className="space-y-1">
            <h2
              id="mapa-comunidades-titulo"
              className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
            >
              Mapa das comunidades
            </h2>
            <p className="text-base text-[var(--color-tinta-suave)]">
              Clique em um marcador para ver o endereço e os horários da
              comunidade.
            </p>
          </div>
          <CommunitiesMap communities={mapMarkers} />
        </section>
      )}
    </MdxPageLayout>
  );
}
