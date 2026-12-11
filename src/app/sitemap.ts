import type { MetadataRoute } from "next";
import { SACRAMENT_SLUGS } from "@/app/sacramentos/[slug]/page";
import { getCanonicalSiteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getCanonicalSiteUrl();

  const staticPaths = [
    "",
    "/horarios",
    "/agenda",
    "/noticias",
    "/fotos",
    "/transmissao",
    "/a-paroquia/historia",
    "/a-paroquia/matriz",
    "/a-paroquia/paroco",
    "/comunidades",
    "/pastorais",
    "/abimc",
    "/sacramentos",
    ...SACRAMENT_SLUGS.map((slug) => `/sacramentos/${slug}`),
    "/contato",
    "/links",
    "/privacidade",
  ];

  return staticPaths.map((routePath) => ({
    url: `${siteUrl}${routePath}`,
    changeFrequency: routePath === "" ? "daily" : "monthly",
    priority: routePath === "" ? 1.0 : 0.7,
  }));
}
