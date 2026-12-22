import Image from "next/image";
import Link from "next/link";
import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  WhatsappLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { ResolvedFooterTone } from "@/domain/liturgy/footer-theme";

export interface SiteFooterProps {
  readonly officialName?: string;
  readonly officeHoursSummary?: string;
  readonly instagramUrl?: string;
  readonly facebookUrl?: string;
  readonly youtubeUrl?: string;
  readonly whatsappUrl?: string;
  readonly tone?: ResolvedFooterTone;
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
  officeHoursSummary,
  instagramUrl = "https://www.instagram.com/imaculadaconceicao_aq/",
  facebookUrl = "https://www.facebook.com/imaculadaconceicaoms",
  youtubeUrl = "https://www.youtube.com/@imaculadaconceicaoms",
  whatsappUrl = "https://wa.me/556799996607",
  tone = "default",
}: SiteFooterProps) {
  const isLight = tone === "white";
  const footerBgClass = isLight
    ? "bg-[var(--color-pedra)] text-[var(--color-azul-profundo)]"
    : "bg-[var(--color-azul-profundo)] text-[var(--color-branco)]";
  const dividerBorderClass = isLight
    ? "border-[var(--color-borda)]"
    : "border-[var(--color-branco)]/[0.14]";
  const divideYClass = isLight
    ? "divide-[var(--color-borda)]"
    : "divide-[var(--color-branco)]/[0.14]";
  const headingTextClass = isLight
    ? "text-[var(--color-tinta-suave)]"
    : "text-[var(--color-branco)]/70";
  const mutedTextClass = isLight
    ? "text-[var(--color-tinta-suave)]"
    : "text-[var(--color-branco)]/80";
  const bodyTextClass = isLight
    ? "text-[var(--color-tinta)]"
    : "text-[var(--color-branco)]/85";
  const linkClass = isLight
    ? "text-[var(--color-azul-profundo)]/85 hover:text-[var(--color-azul-mariano)]"
    : "text-[var(--color-branco)]/85 hover:text-[var(--color-branco)]";
  const whatsappBtnClass = isLight
    ? "border-[var(--color-azul-profundo)]/30 bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:border-[var(--color-azul-profundo)]/60 hover:bg-[var(--color-marfim)]"
    : "border-[var(--color-branco)]/30 bg-[var(--color-branco)]/10 text-[var(--color-branco)] hover:border-[var(--color-branco)]/60 hover:bg-[var(--color-branco)]/20";
  const logoBgClass = isLight
    ? "bg-[var(--color-azul-profundo)] opacity-95"
    : "bg-[var(--color-branco)] opacity-90";
  const smallMarkFilterClass = isLight
    ? "opacity-75"
    : "brightness-0 invert opacity-70";
  const creditLogoFilterClass = isLight
    ? "opacity-80"
    : "brightness-0 invert opacity-80";
  const focusClass = isLight
    ? "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-azul-mariano)]"
    : FOCUS_CLASS;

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
      data-surface={isLight ? undefined : "dark"}
      className={`mt-16 ${footerBgClass}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* 1. Área principal em duas colunas separadas por linha vertical fina */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Coluna esquerda: identidade + secretaria */}
          <div
            className={`flex flex-col justify-between gap-5 border-b py-8 lg:col-span-5 lg:border-r lg:border-b-0 lg:py-9 lg:pr-10 ${dividerBorderClass}`}
          >
            <div>
              <span
                role="img"
                aria-label={officialName}
                className={`block aspect-[2310/406] h-11 max-w-full sm:h-13 ${logoBgClass}`}
                style={{
                  maskImage: "url(/logo-footer.svg)",
                  maskRepeat: "no-repeat",
                  maskPosition: "left center",
                  maskSize: "contain",
                  WebkitMaskImage: "url(/logo-footer.svg)",
                  WebkitMaskRepeat: "no-repeat",
                  WebkitMaskPosition: "left center",
                  WebkitMaskSize: "contain",
                }}
              />
            </div>

            <div
              className={`space-y-6 border-t pt-5 text-sm lg:border-t-0 lg:pt-0 ${dividerBorderClass}`}
            >
              {officeHoursSummary && (
                <p className={`text-sm text-balance ${bodyTextClass}`}>
                  Atendimento da Secretaria Paroquial: {officeHoursSummary}
                </p>
              )}

              {whatsappUrl && (
                <div>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors ${whatsappBtnClass} ${focusClass}`}
                  >
                    <WhatsappLogoIcon
                      aria-hidden="true"
                      weight="fill"
                      className="size-4 shrink-0"
                    />
                    Falar pelo WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Coluna direita: duas listas de links lado a lado */}
          <div
            className={`grid grid-cols-1 divide-y sm:grid-cols-2 sm:divide-y-0 lg:col-span-7 lg:pl-12 ${divideYClass}`}
          >
            <nav
              aria-label="Vida paroquial"
              className="py-7 sm:py-8 sm:pr-6 lg:py-9"
            >
              <p
                className={`mb-2.5 text-[13px] font-semibold uppercase tracking-[0.12em] ${headingTextClass}`}
              >
                Vida paroquial
              </p>
              <ul className="space-y-0.5">
                {PARISH_LIFE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`inline-flex min-h-11 items-center text-base underline-offset-4 transition-colors sm:min-h-0 sm:py-0.5 ${linkClass} ${focusClass}`}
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
              <p
                className={`mb-2.5 text-[13px] font-semibold uppercase tracking-[0.12em] ${headingTextClass}`}
              >
                A paróquia
              </p>
              <ul className="space-y-0.5">
                {PARISH_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`inline-flex min-h-11 items-center text-base underline-offset-4 transition-colors sm:min-h-0 sm:py-0.5 ${linkClass} ${focusClass}`}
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
        <div
          className={`grid grid-cols-1 items-center gap-3 border-t py-4 lg:grid-cols-3 ${dividerBorderClass}`}
        >
          <p className={`text-xs ${mutedTextClass}`}>© 2026 {officialName}</p>

          <div className="flex items-center lg:justify-center">
            <Image
              src="/icon-mark.png"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              sizes="32px"
              className={`h-7 w-auto object-contain ${smallMarkFilterClass}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 lg:justify-end">
            <Link
              href="/privacidade"
              className={`inline-flex min-h-11 items-center text-sm underline-offset-4 transition-colors hover:underline sm:min-h-0 sm:py-0.5 ${linkClass} ${focusClass}`}
            >
              Privacidade
            </Link>
            <Link
              href="/painel"
              className={`inline-flex min-h-11 items-center text-sm underline-offset-4 transition-colors hover:underline sm:min-h-0 sm:py-0.5 ${linkClass} ${focusClass}`}
            >
              Painel paroquial
            </Link>
          </div>
        </div>

        {/* 3. Faixa final */}
        <div
          className={`flex flex-col gap-3 border-t py-4 lg:flex-row lg:items-center lg:justify-between ${dividerBorderClass}`}
        >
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
                    className={`inline-flex size-11 items-center justify-center transition-colors sm:size-9 ${linkClass} ${focusClass}`}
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
              className={`inline-flex min-h-11 items-center gap-2 text-sm transition-colors sm:min-h-0 sm:py-0.5 ${linkClass} ${focusClass}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/joaocouto.svg"
                alt="joaocouto.com"
                width={121}
                height={16}
                className={`h-3 w-auto shrink-0 object-contain ${creditLogoFilterClass}`}
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
