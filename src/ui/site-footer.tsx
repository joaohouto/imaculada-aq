import Link from "next/link";
import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  LockKeyIcon,
  PhoneIcon,
  WhatsappLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";

export interface SiteFooterProps {
  readonly officialName?: string;
  readonly cnpj?: string;
  readonly phone?: string;
  readonly instagramUrl?: string;
  readonly facebookUrl?: string;
  readonly youtubeUrl?: string;
  readonly whatsappUrl?: string;
}

const PARISH_LIFE_LINKS = [
  { href: "/horarios", label: "Horários" },
  { href: "/transmissao", label: "Transmissão ao vivo" },
  { href: "/agenda", label: "Agenda paroquial" },
  { href: "/noticias", label: "Notícias" },
  { href: "/fotos", label: "Fotos" },
  { href: "/links", label: "Links rápidos" },
] as const;

const INSTITUTIONAL_LINKS = [
  { href: "/a-paroquia/historia", label: "Nossa História" },
  { href: "/a-paroquia/matriz", label: "A Matriz" },
  { href: "/a-paroquia/paroco", label: "Párocos" },
  { href: "/comunidades", label: "Comunidades" },
  { href: "/pastorais", label: "Pastorais" },
  { href: "/sacramentos", label: "Sacramentos" },
  { href: "/abimc", label: "ABIMC" },
] as const;

export function SiteFooter({
  officialName = "Paróquia Nossa Senhora da Imaculada Conceição",
  cnpj = "",
  phone = "",
  instagramUrl = "https://www.instagram.com/imaculadaconceicao_aq/",
  facebookUrl = "https://www.facebook.com/imaculadaconceicaoms",
  youtubeUrl = "https://www.youtube.com/@imaculadaconceicaoms",
  whatsappUrl = "https://wa.me/556799996607",
}: SiteFooterProps) {
  const socialLinks = [
    instagramUrl
      ? {
          href: instagramUrl,
          label: "Instagram",
          icon: InstagramLogoIcon,
        }
      : null,
    facebookUrl
      ? {
          href: facebookUrl,
          label: "Facebook",
          icon: FacebookLogoIcon,
        }
      : null,
    youtubeUrl
      ? {
          href: youtubeUrl,
          label: "YouTube",
          icon: YoutubeLogoIcon,
        }
      : null,
    whatsappUrl
      ? {
          href: whatsappUrl,
          label: "WhatsApp",
          icon: WhatsappLogoIcon,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <footer
      data-surface="dark"
      className="relative mt-16 overflow-hidden border-t-2 border-[var(--color-dourado)] bg-[var(--color-azul-profundo)] text-[var(--color-branco)]"
    >
      {/* Textura sutil de fundo + brilho quente discreto no canto superior */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_15%_0%,rgba(242,213,138,0.08),transparent_70%),radial-gradient(rgba(242,213,138,0.09)_1px,transparent_1px)] [background-size:100%_100%,24px_24px]"
      />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icon.svg"
                alt=""
                aria-hidden="true"
                width={72}
                height={64}
                className="h-16 w-auto object-contain brightness-0 invert opacity-65"
              />
              <div className="space-y-1.5">
                <p className="font-[family-name:var(--font-title)] text-lg font-semibold leading-snug text-[var(--color-branco)] text-balance">
                  {officialName}
                </p>
                <p className="text-sm font-medium text-[var(--color-ouro-claro)]">
                  Aquidauana-MS · Diocese de Jardim
                </p>
                <p className="text-sm text-[var(--color-branco)]/90">
                  Missionários Redentoristas (C.Ss.R.)
                </p>
                {(phone || cnpj) && (
                  <div className="space-y-1 pt-1 text-sm text-[var(--color-branco)]/90">
                    {phone && (
                      <p className="flex items-center gap-2">
                        <PhoneIcon
                          aria-hidden="true"
                          weight="light"
                          className="size-4 shrink-0 text-[var(--color-ouro-claro)]"
                        />
                        <a
                          href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                          className="underline-offset-4 hover:text-[var(--color-ouro-claro)] hover:underline"
                        >
                          {phone}
                        </a>
                      </p>
                    )}
                    {cnpj && (
                      <p className="text-xs text-[var(--color-branco)]/80">
                        CNPJ: {cnpj}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ouro-claro)]">
                  Canais oficiais
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {socialLinks.map(({ href, label, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-ouro-claro)]/35 bg-[var(--color-branco)]/[0.06] px-4 py-2 text-sm font-semibold text-[var(--color-branco)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-ouro-claro)] hover:bg-[var(--color-ouro-claro)]/15 hover:text-[var(--color-ouro-claro)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <Icon
                        aria-hidden="true"
                        weight="light"
                        className="size-4 shrink-0 text-[var(--color-ouro-claro)] transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                      <span>{label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <nav aria-label="Vida paroquial" className="space-y-3 lg:col-span-2">
            <p className="font-[family-name:var(--font-title)] text-sm font-semibold uppercase tracking-wider text-[var(--color-ouro-claro)]">
              Vida Paroquial
            </p>
            <ul className="space-y-0.5 text-sm">
              {PARISH_LIFE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-10 items-center text-[var(--color-branco)]/95 underline-offset-4 hover:text-[var(--color-ouro-claro)] hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="A Paróquia" className="space-y-3 lg:col-span-3">
            <p className="font-[family-name:var(--font-title)] text-sm font-semibold uppercase tracking-wider text-[var(--color-ouro-claro)]">
              A Paróquia
            </p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-sm lg:grid-cols-1">
              {INSTITUTIONAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-10 items-center text-[var(--color-branco)]/95 underline-offset-4 hover:text-[var(--color-ouro-claro)] hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav
            aria-label="Atendimento e acesso"
            className="space-y-3 lg:col-span-2"
          >
            <p className="font-[family-name:var(--font-title)] text-sm font-semibold uppercase tracking-wider text-[var(--color-ouro-claro)]">
              Atendimento
            </p>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link
                  href="/contato"
                  className="inline-flex min-h-10 items-center text-[var(--color-branco)]/95 underline-offset-4 hover:text-[var(--color-ouro-claro)] hover:underline"
                >
                  Contato e Secretaria
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidade"
                  className="inline-flex min-h-10 items-center text-[var(--color-branco)]/95 underline-offset-4 hover:text-[var(--color-ouro-claro)] hover:underline"
                >
                  Privacidade
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/painel"
                  className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-field)] border border-[var(--color-ouro-claro)]/45 bg-[var(--color-branco)]/[0.04] px-3.5 py-1.5 text-sm font-semibold text-[var(--color-ouro-claro)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-ouro-claro)] hover:bg-[var(--color-ouro-claro)]/15 hover:text-[var(--color-branco)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <LockKeyIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-4 shrink-0"
                  />
                  Painel Paroquial
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-branco)]/15 pt-6 text-xs text-[var(--color-ouro-claro)]">
          <div className="space-y-1">
            <p>{officialName} · Aquidauana-MS</p>
            <p className="text-[var(--color-branco)]/75">
              Comunicação e identidade visual: Pastoral da Comunicação (Pascom)
            </p>
          </div>

          <a
            href="https://joaocouto.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Desenvolvido por joaocouto.com"
            className="inline-flex min-h-8 items-center gap-2 opacity-65 transition-opacity hover:opacity-100"
          >
            <span className="text-[11px] text-[var(--color-branco)]/75">
              Desenvolvimento:
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/joaocouto.svg"
              alt="joaocouto.com"
              width={121}
              height={16}
              className="h-3 w-auto shrink-0 object-contain brightness-0 invert opacity-75"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
