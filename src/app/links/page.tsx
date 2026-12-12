import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowSquareOutIcon,
} from "@phosphor-icons/react/dist/ssr";
import { isValidCivilDate, toParishCivilDate } from "@/domain/time/civil-date";
import type { LinkImageLayout } from "@/server/schemas/banner-link.schema";
import { listPublicLinkItems } from "@/server/services/banner-link-service";
import { getPublicSiteSettings } from "@/server/services/site-settings-service";
import { LinkIcon } from "@/ui/links/link-icon";
import { OptimizedImage } from "@/ui/optimized-image";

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
  readonly imageLayout?: LinkImageLayout;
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
          <div className="mx-auto flex size-24 items-end justify-center overflow-hidden">
            <Image
              src="/icon-mark.png"
              alt=""
              aria-hidden="true"
              width={96}
              height={96}
              sizes="96px"
              priority
              className="h-auto w-full object-contain"
            />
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
            const isBanner = Boolean(
              item.imageUrl && item.imageLayout === "banner",
            );
            const classes =
              "group flex w-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-branco)] text-left text-base font-semibold text-[var(--color-azul-profundo)] shadow-xs transition-[background-color,border-color,box-shadow,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.98] hover:border-[var(--color-azul-mariano)]/60 hover:bg-[var(--color-marfim)] hover:shadow-md";

            const cardContent = (
              <>
                {isBanner && item.imageUrl && (
                  <OptimizedImage
                    src={item.imageUrl}
                    alt=""
                    width={720}
                    className="aspect-[16/9] w-full"
                    imgClassName="transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                  />
                )}
                <div className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3">
                  <span className="flex items-center gap-3">
                    {item.imageUrl && !isBanner ? (
                      <OptimizedImage
                        src={item.imageUrl}
                        alt=""
                        width={96}
                        className="size-10 shrink-0 rounded-[var(--radius-field)]"
                      />
                    ) : item.icon ? (
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-field)] bg-[var(--color-pedra)] text-[var(--color-azul-mariano)] transition-colors duration-200 group-hover:bg-[var(--color-azul-mariano)] group-hover:text-[var(--color-branco)]">
                        <LinkIcon name={item.icon} className="size-5" />
                      </span>
                    ) : null}
                    <span className="transition-colors duration-200 group-hover:text-[var(--color-azul-mariano)]">
                      {item.label}
                    </span>
                  </span>
                  {isExternal ? (
                    <ArrowSquareOutIcon
                      aria-hidden="true"
                      weight="light"
                      className="size-5 shrink-0 text-[var(--color-tinta-suave)] transition-[color,transform] duration-150 ease-[var(--ease-out)] group-hover:text-[var(--color-azul-mariano)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5"
                    />
                  ) : (
                    <ArrowRightIcon
                      aria-hidden="true"
                      weight="light"
                      className="size-5 shrink-0 text-[var(--color-tinta-suave)] transition-[color,transform] duration-150 ease-[var(--ease-out)] group-hover:text-[var(--color-azul-mariano)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5"
                    />
                  )}
                </div>
              </>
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
                  {cardContent}
                </a>
              );
            }

            return (
              <Link key={item.id} href={item.url} className={classes}>
                {cardContent}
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
