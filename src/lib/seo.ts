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
