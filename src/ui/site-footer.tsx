import Image from "next/image";
import Link from "next/link";
import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";

export interface SiteFooterProps {
  readonly officialName?: string;
  readonly phone?: string;
  readonly officeHoursSummary?: string;
  readonly instagramUrl?: string;
  readonly facebookUrl?: string;
  readonly youtubeUrl?: string;
  readonly whatsappUrl?: string;
}

const PARISH_LIFE_LINKS = [
  { href: "/horarios", label: "Horários" },
  { href: "/transmissao", label: "Transmissão" },
  { href: "/calendario", label: "Calendário" },
  { href: "/noticias", label: "Notícias" },
  { href: "/fotos", label: "Fotos" },
] as const;

const PARISH_LINKS = [
  { href: "/a-paroquia/historia", label: "Nossa História" },
  { href: "/tour-360", label: "Tour Virtual 360°" },
  { href: "/a-paroquia/paroco", label: "Párocos e Clero" },
  { href: "/comunidades", label: "Comunidades" },
  { href: "/pastorais", label: "Pastorais e Movimentos" },
  { href: "/sacramentos", label: "Sacramentos e Exéquias" },
  { href: "/abimc", label: "ABIMC" },
] as const;

const FOCUS_CLASS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ouro-claro)]";

export function SiteFooter({
  officialName = "Paróquia Nossa Senhora da Imaculada Conceição",
  phone = "",
  officeHoursSummary,
  instagramUrl = "https://www.instagram.com/imaculadaconceicao_aq/",
  facebookUrl = "https://www.facebook.com/imaculadaconceicaoms",
  youtubeUrl = "https://www.youtube.com/@imaculadaconceicaoms",
  whatsappUrl = "https://wa.me/556799996607",
}: SiteFooterProps) {
  const socialIcons = [
    instagramUrl
      ? {
          href: instagramUrl,
          ariaLabel: "Instagram da paróquia",
          icon: InstagramLogoIcon,
        }
      : null,
    youtubeUrl
      ? {
          href: youtubeUrl,
          ariaLabel: "YouTube da paróquia",
          icon: YoutubeLogoIcon,
        }
      : null,
    facebookUrl
      ? {
          href: facebookUrl,
          ariaLabel: "Facebook da paróquia",
          icon: FacebookLogoIcon,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <footer
      data-surface="dark"
      className="mt-16 border-t border-[var(--color-branco)]/[0.14] bg-[var(--color-azul-profundo)] text-[var(--color-branco)]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* 1. Área principal em duas colunas separadas por linha vertical fina */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Coluna esquerda: identidade + secretaria */}
          <div className="flex flex-col justify-between gap-5 border-b border-[var(--color-branco)]/[0.14] py-8 lg:col-span-5 lg:border-r lg:border-b-0 lg:py-9 lg:pr-10">
            <div className="flex items-start gap-3.5">
              <Image
                src="/icon-mark.png"
                alt=""
                aria-hidden="true"
                width={48}
                height={48}
                sizes="48px"
                className="mt-0.5 h-11 w-auto shrink-0 object-contain brightness-0 invert opacity-80"
              />
              <div className="space-y-1">
                <p className="font-[family-name:var(--font-title)] text-base leading-snug font-semibold text-[var(--color-branco)]">
                  {officialName}
                </p>
                <p className="text-sm text-[var(--color-branco)]/80">
                  Aquidauana/MS · Diocese de Jardim
                </p>
                <p className="text-sm text-[var(--color-branco)]/75">
                  Missionários Redentoristas
                </p>
              </div>
            </div>

            <div className="space-y-1 border-t border-[var(--color-branco)]/[0.14] pt-5 text-sm lg:border-t-0 lg:pt-0">
              {officeHoursSummary && (
                <p className="text-sm text-[var(--color-branco)]/85">
                  Secretaria: {officeHoursSummary}
                </p>
              )}
              {phone && (
                <p>
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                    className={`inline-flex min-h-11 items-center text-sm text-[var(--color-branco)]/85 underline-offset-4 transition-colors hover:text-[var(--color-branco)] hover:underline sm:min-h-0 sm:py-0.5 ${FOCUS_CLASS}`}
                  >
                    {phone}
                  </a>
                </p>
              )}
              {whatsappUrl && (
                <p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center text-base font-medium text-[var(--color-branco)]/90 underline decoration-[var(--color-branco)]/35 underline-offset-4 transition-colors hover:text-[var(--color-branco)] hover:decoration-[var(--color-branco)] sm:min-h-0 sm:py-0.5 ${FOCUS_CLASS}`}
                  >
                    Falar pelo WhatsApp
                  </a>
                </p>
              )}
            </div>
          </div>

          {/* Coluna direita: duas listas de links lado a lado */}
          <div className="grid grid-cols-1 divide-y divide-[var(--color-branco)]/[0.14] sm:grid-cols-2 sm:divide-y-0 lg:col-span-7 lg:pl-12">
            <nav
              aria-label="Vida paroquial"
              className="py-7 sm:py-8 sm:pr-6 lg:py-9"
            >
              <p className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--color-branco)]/40">
                Vida paroquial
              </p>
              <ul className="space-y-0.5">
                {PARISH_LIFE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`inline-flex min-h-11 items-center text-base text-[var(--color-branco)]/85 underline-offset-4 transition-colors hover:text-[var(--color-branco)] hover:underline sm:min-h-0 sm:py-0.5 ${FOCUS_CLASS}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav
              aria-label="A paróquia"
              className="py-7 sm:py-8 sm:pl-6 lg:py-9"
            >
              <p className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--color-branco)]/40">
                A paróquia
              </p>
              <ul className="space-y-0.5">
                {PARISH_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`inline-flex min-h-11 items-center text-base text-[var(--color-branco)]/85 underline-offset-4 transition-colors hover:text-[var(--color-branco)] sm:min-h-0 sm:py-0.5 ${FOCUS_CLASS}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        {/* 2. Faixa do meio em três partes */}
        <div className="grid grid-cols-1 items-center gap-3 border-t border-[var(--color-branco)]/[0.14] py-4 lg:grid-cols-3">
          <p className="text-xs text-[var(--color-branco)]/80">
            © 2026 {officialName}
          </p>

          <div className="flex items-center lg:justify-center">
            <Image
              src="/icon-mark.png"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              sizes="32px"
              className="h-7 w-auto object-contain brightness-0 invert opacity-70"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 lg:justify-end">
            <Link
              href="/privacidade"
              className={`inline-flex min-h-11 items-center text-sm text-[var(--color-branco)]/85 underline-offset-4 transition-colors hover:text-[var(--color-branco)] hover:underline sm:min-h-0 sm:py-0.5 ${FOCUS_CLASS}`}
            >
              Privacidade
            </Link>
            <Link
              href="/painel"
              className={`inline-flex min-h-11 items-center text-sm text-[var(--color-branco)]/85 underline-offset-4 transition-colors hover:text-[var(--color-branco)] hover:underline sm:min-h-0 sm:py-0.5 ${FOCUS_CLASS}`}
            >
              Painel paroquial
            </Link>
          </div>
        </div>

        {/* 3. Faixa final */}
        <div className="flex flex-col gap-3 border-t border-[var(--color-branco)]/[0.14] py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {socialIcons.length > 0 && (
              <div className="flex items-center gap-1">
                {socialIcons.map(({ href, ariaLabel, icon: Icon }) => (
                  <a
                    key={ariaLabel}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ariaLabel}
                    className={`inline-flex size-11 items-center justify-center text-[var(--color-branco)]/85 transition-colors hover:text-[var(--color-branco)] sm:size-9 ${FOCUS_CLASS}`}
                  >
                    <Icon aria-hidden="true" weight="fill" className="size-5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href="https://joaocouto.com"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center gap-2 text-sm text-[var(--color-branco)]/75 transition-colors hover:text-[var(--color-branco)] sm:min-h-0 sm:py-0.5 ${FOCUS_CLASS}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/joaocouto.svg"
                alt="joaocouto.com"
                width={121}
                height={16}
                className="h-3 w-auto shrink-0 object-contain brightness-0 invert opacity-80"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
