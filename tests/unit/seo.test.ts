import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { buildCatholicChurchJsonLd, buildEventJsonLd } from "@/lib/seo";
import { DEFAULT_PUBLIC_SITE_SETTINGS } from "@/server/services/site-settings-service";

describe("SEO base (sitemap, robots e JSON-LD)", () => {
  it("sitemap lista rotas públicas e nunca inclui /painel ou /dev", () => {
    const entries = sitemap();
    const urls = entries.map((item) => item.url);

    expect(urls.some((u) => u.endsWith("/a-paroquia/historia"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/sacramentos/batismo"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/contato"))).toBe(true);
    expect(urls.some((u) => u.includes("/painel"))).toBe(false);
    expect(urls.some((u) => u.includes("/dev/"))).toBe(false);
  });

  it("robots bloqueia /painel/ e aponta para sitemap.xml", () => {
    const config = robots();
    const firstRule = Array.isArray(config.rules)
      ? config.rules[0]
      : config.rules;

    expect(firstRule?.disallow).toContain("/painel/");
    expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it("JSON-LD gera objeto CatholicChurch válido", () => {
    const jsonLd = buildCatholicChurchJsonLd(
      {
        ...DEFAULT_PUBLIC_SITE_SETTINGS,
        address: "Centro, Aquidauana-MS",
        geo: { lat: -20.4711, lng: -55.7872 },
      },
      "https://imaculadaconceicao.org.br",
    );

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("CatholicChurch");
    expect(jsonLd.name).toBe("Paróquia Nossa Senhora da Imaculada Conceição");
    expect(jsonLd.url).toBe("https://imaculadaconceicao.org.br");
  });

  it("JSON-LD gera Event válido apenas para edições confirmadas com data", () => {
    const now = new Date("2026-12-01T00:00:00.000Z");
    const series = {
      id: "507f1f77bcf86cd799439011",
      name: "Novena e Festa da Padroeira",
      slug: "novena-e-festa-da-padroeira",
      category: "parish" as const,
      description: "Novena anual",
      recurring: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    };

    const confirmed = buildEventJsonLd(
      series,
      {
        id: "507f1f77bcf86cd799439012",
        seriesId: series.id,
        year: 2027,
        startDate: "2027-11-29",
        endDate: "2027-12-08",
        status: "confirmed",
        program: [],
        createdAt: now,
        updatedAt: now,
      },
      "https://imaculadaconceicao.org.br",
    );

    expect(confirmed?.["@type"]).toBe("Event");
    expect(confirmed?.startDate).toBe("2027-11-29");

    const toConfirm = buildEventJsonLd(
      series,
      {
        id: "507f1f77bcf86cd799439013",
        seriesId: series.id,
        year: 2028,
        status: "to_confirm",
        program: [],
        createdAt: now,
        updatedAt: now,
      },
      "https://imaculadaconceicao.org.br",
    );
    expect(toConfirm).toBeNull();
  });
});
