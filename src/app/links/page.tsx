import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowSquareOutIcon,
  ChurchIcon,
} from "@phosphor-icons/react/dist/ssr";
import { isValidCivilDate, toParishCivilDate } from "@/domain/time/civil-date";
import { listPublicLinkItems } from "@/server/services/banner-link-service";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { LinkIcon } from "@/ui/links/link-icon";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Links Rápidos",
  description:
    "Atalhos oficiais da Paróquia Nossa Senhora da Imaculada Conceição — Aquidauana-MS.",
};

interface DisplayLinkItem {
  readonly id: string;
  readonly label: string;
  readonly url: string;
  readonly icon?: string;
  readonly imageUrl?: string;
}

const DEFAULT_FALLBACK_LINKS: readonly DisplayLinkItem[] = [
  {
    id: "def-horarios",
    label: "Horários de Missas e Confissões",
    url: "/horarios",
    icon: "clock",
  },
  {
    id: "def-transmissao",
    label: "Transmissão ao vivo",
    url: "/transmissao",
    icon: "broadcast",
  },
  {
    id: "def-agenda",
    label: "Agenda Paroquial",
    url: "/agenda",
    icon: "calendar",
  },
  {
    id: "def-fotos",
    label: "Fotos das Celebrações",
    url: "/fotos",
    icon: "camera",
  },
  {
    id: "def-contato",
    label: "Secretaria e Contato",
    url: "/contato",
    icon: "phone",
  },
];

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

  const items: readonly DisplayLinkItem[] =
    customLinks.length > 0 ? customLinks : DEFAULT_FALLBACK_LINKS;

  return (
    <section className="mx-auto flex min-h-dvh max-w-lg flex-col justify-between gap-8 px-4 py-12 text-center sm:px-6">
      <div className="space-y-8">
        <header className="space-y-3">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-[var(--color-dourado)] bg-[var(--color-azul-profundo)] text-[var(--color-ouro-claro)]">
            <ChurchIcon aria-hidden="true" weight="light" className="size-8" />
          </div>
          <div className="space-y-1">
            <h1 className="font-[family-name:var(--font-title)] text-2xl font-semibold uppercase tracking-wide text-[var(--color-azul-profundo)] sm:text-3xl">
              {settings.officialName}
            </h1>
            <p className="text-base text-[var(--color-tinta-suave)]">
              Aquidauana-MS · Diocese de Jardim
            </p>
          </div>
        </header>

        <nav aria-label="Links oficiais" className="flex flex-col gap-3">
          {items.map((item) => {
            const isExternal =
              item.url.startsWith("http://") || item.url.startsWith("https://");
            const classes =
              "group flex min-h-14 w-full items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-azul-mariano)] bg-[var(--color-branco)] px-4 py-3 text-left text-base font-semibold text-[var(--color-azul-profundo)] transition-colors hover:bg-[var(--color-azul-mariano)] hover:text-[var(--color-branco)]";

            const leadingContent = (
              <span className="flex items-center gap-3">
                {item.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.imageUrl}
                    alt=""
                    aria-hidden="true"
                    className="size-10 shrink-0 rounded-[var(--radius-field)] object-cover"
                  />
                ) : item.icon ? (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-field)] bg-[var(--color-pedra)] text-[var(--color-azul-mariano)] group-hover:bg-[var(--color-azul-profundo)] group-hover:text-[var(--color-ouro-claro)]">
                    <LinkIcon name={item.icon} className="size-5" />
                  </span>
                ) : null}
                <span>{item.label}</span>
              </span>
            );

            if (isExternal) {
              return (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classes}
                >
                  {leadingContent}
                  <ArrowSquareOutIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5 shrink-0"
                  />
                </a>
              );
            }

            return (
              <Link key={item.id} href={item.url} className={classes}>
                {leadingContent}
                <ArrowRightIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5 shrink-0"
                />
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
        >
          Acessar site completo
          <ArrowRightIcon
            aria-hidden="true"
            weight="light"
            className="size-4"
          />
        </Link>
      </div>
    </section>
  );
}
