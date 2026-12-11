import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowSquareOutIcon,
} from "@phosphor-icons/react/dist/ssr";
import { isValidCivilDate, toParishCivilDate } from "@/domain/time/civil-date";
import { listPublicLinkItems } from "@/server/services/banner-link-service";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Links Rápidos",
  description:
    "Atalhos oficiais da Paróquia Nossa Senhora da Imaculada Conceição — Aquidauana-MS.",
};

const DEFAULT_FALLBACK_LINKS = [
  {
    id: "def-horarios",
    label: "Horários de Missas e Confissões",
    url: "/horarios",
  },
  { id: "def-transmissao", label: "Transmissão ao vivo", url: "/transmissao" },
  { id: "def-agenda", label: "Agenda Paroquial", url: "/agenda" },
  { id: "def-fotos", label: "Fotos das Celebrações", url: "/fotos" },
  { id: "def-contato", label: "Secretaria e Contato", url: "/contato" },
] as const;

export default async function LinksPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ data?: string }>;
}) {
  const params = await searchParams;
  const today =
    params.data &&
    process.env.NODE_ENV !== "production" &&
    process.env.E2E_FAKE_AUTH === "true" &&
    isValidCivilDate(params.data)
      ? params.data
      : toParishCivilDate(new Date());

  const [settings, customLinks] = await Promise.all([
    getPublicSiteSettings(),
    listPublicLinkItems(today),
  ]);

  const items = customLinks.length > 0 ? customLinks : DEFAULT_FALLBACK_LINKS;

  return (
    <section className="mx-auto max-w-lg space-y-8 px-4 py-12 text-center sm:px-6">
      <header className="space-y-2">
        <h1 className="font-[family-name:var(--font-title)] text-2xl font-semibold uppercase tracking-wide text-[var(--color-azul-profundo)] sm:text-3xl">
          {settings.officialName}
        </h1>
        <p className="text-base text-[var(--color-tinta-suave)]">
          Aquidauana-MS · Diocese de Jardim
        </p>
      </header>

      <nav aria-label="Links oficiais" className="flex flex-col gap-3">
        {items.map((item) => {
          const isExternal =
            item.url.startsWith("http://") || item.url.startsWith("https://");
          const classes =
            "inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-[var(--radius-pill)] border border-[var(--color-azul-mariano)] bg-[var(--color-branco)] px-6 py-3 text-base font-semibold text-[var(--color-azul-profundo)] transition-colors hover:bg-[var(--color-azul-mariano)] hover:text-[var(--color-branco)]";

          if (isExternal) {
            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={classes}
              >
                <span>{item.label}</span>
                <ArrowSquareOutIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5 shrink-0"
                />
              </a>
            );
          }

          return (
            <Link key={item.id} href={item.url} className={classes}>
              <span>{item.label}</span>
              <ArrowRightIcon
                aria-hidden="true"
                weight="bold"
                className="size-5 shrink-0"
              />
            </Link>
          );
        })}
      </nav>
    </section>
  );
}
