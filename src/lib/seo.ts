import type {
  EventOccurrenceDto,
  EventSeriesDto,
} from "@/server/schemas/event.schema";
import type { PostDto } from "@/server/schemas/post.schema";
import type { PublicSiteSettings } from "@/server/services/site-settings-service";

export function getCanonicalSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw && (raw.startsWith("http://") || raw.startsWith("https://"))) {
    return raw.replace(/\/$/, "");
  }
  return "http://localhost:3000";
}

export function buildCatholicChurchJsonLd(
  settings: PublicSiteSettings,
  siteUrl: string = getCanonicalSiteUrl(),
): Record<string, unknown> {
  const sameAs = [settings.socials.instagram, settings.socials.youtube].filter(
    (url): url is string => Boolean(url),
  );

  return {
    "@context": "https://schema.org",
    "@type": "CatholicChurch",
    name: settings.officialName,
    ...(settings.aliases.length > 0 ? { alternateName: settings.aliases } : {}),
    url: siteUrl,
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.email ? { email: settings.email } : {}),
    address: {
      "@type": "PostalAddress",
      ...(settings.address ? { streetAddress: settings.address } : {}),
      addressLocality: "Aquidauana",
      addressRegion: "MS",
      addressCountry: "BR",
    },
    ...(settings.geo
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: settings.geo.lat,
            longitude: settings.geo.lng,
          },
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildEventJsonLd(
  series: EventSeriesDto,
  occurrence: EventOccurrenceDto,
  siteUrl: string = getCanonicalSiteUrl(),
): Record<string, unknown> | null {
  if (occurrence.status !== "confirmed" || !occurrence.startDate) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${series.name} ${occurrence.year}`,
    description: series.description || series.name,
    startDate: occurrence.startTime
      ? `${occurrence.startDate}T${occurrence.startTime}:00-04:00`
      : occurrence.startDate,
    ...(occurrence.endDate
      ? {
          endDate: occurrence.endTime
            ? `${occurrence.endDate}T${occurrence.endTime}:00-04:00`
            : occurrence.endDate,
        }
      : {}),
    eventStatus: "https://schema.org/EventScheduled",
    url: `${siteUrl}/calendario/${series.slug}/${occurrence.year}`,
    location: {
      "@type": "Place",
      name:
        occurrence.location ||
        "Igreja Matriz Nossa Senhora da Imaculada Conceição",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Aquidauana",
        addressRegion: "MS",
        addressCountry: "BR",
      },
    },
  };
}

export function buildArticleJsonLd(
  post: PostDto,
  siteUrl: string = getCanonicalSiteUrl(),
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.summary,
    url: `${siteUrl}/noticias/${post.slug}`,
    ...(post.publishedAt
      ? { datePublished: post.publishedAt.toISOString() }
      : {}),
    dateModified: post.updatedAt.toISOString(),
    publisher: {
      "@type": "Organization",
      name: "Paróquia Nossa Senhora da Imaculada Conceição",
    },
  };
}
