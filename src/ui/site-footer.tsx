import Link from "next/link";
import {
  InstagramLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";

export interface SiteFooterProps {
  readonly officialName?: string;
  readonly instagramUrl?: string;
  readonly youtubeUrl?: string;
}

export function SiteFooter({
  officialName = "Paróquia Nossa Senhora da Imaculada Conceição",
  instagramUrl = "https://www.instagram.com/imaculadaconceicao_aq",
  youtubeUrl = "https://www.youtube.com/@imaculadaconceicaoms",
}: SiteFooterProps) {
  return (
    <footer
      data-surface="dark"
      className="mt-16 border-t-2 border-[var(--color-dourado)] bg-[var(--color-azul-profundo)] text-[var(--color-branco)]"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3 sm:px-6">
        <div className="space-y-3">
          <p className="font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-branco)]">
            {officialName}
          </p>
          <p className="text-base text-[var(--color-ouro-claro)]">
            Aquidauana-MS · Diocese de Jardim · Decanato Pantaneira
          </p>
          <p className="text-sm text-[var(--color-branco)]">
            Missionários Redentoristas (C.Ss.R.)
          </p>
        </div>

        <nav aria-label="Atalhos do rodapé" className="space-y-2">
          <p className="font-[family-name:var(--font-title)] text-base font-semibold text-[var(--color-ouro-claro)]">
            A Paróquia
          </p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <li>
              <Link
                href="/a-paroquia/historia"
                className="inline-flex min-h-11 items-center text-[var(--color-branco)] underline-offset-4 hover:underline"
              >
                Nossa História
              </Link>
            </li>
            <li>
              <Link
                href="/a-paroquia/matriz"
                className="inline-flex min-h-11 items-center text-[var(--color-branco)] underline-offset-4 hover:underline"
              >
                A Matriz
              </Link>
            </li>
            <li>
              <Link
                href="/sacramentos"
                className="inline-flex min-h-11 items-center text-[var(--color-branco)] underline-offset-4 hover:underline"
              >
                Sacramentos
              </Link>
            </li>
            <li>
              <Link
                href="/abinc"
                className="inline-flex min-h-11 items-center text-[var(--color-branco)] underline-offset-4 hover:underline"
              >
                ABINC
              </Link>
            </li>
            <li>
              <Link
                href="/contato"
                className="inline-flex min-h-11 items-center text-[var(--color-branco)] underline-offset-4 hover:underline"
              >
                Contato
              </Link>
            </li>
            <li>
              <Link
                href="/privacidade"
                className="inline-flex min-h-11 items-center text-[var(--color-branco)] underline-offset-4 hover:underline"
              >
                Privacidade
              </Link>
            </li>
          </ul>
        </nav>

        <div className="space-y-3">
          <p className="font-[family-name:var(--font-title)] text-base font-semibold text-[var(--color-ouro-claro)]">
            Redes e créditos
          </p>
          <div className="flex flex-wrap gap-3">
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-ouro-claro)] px-3.5 py-2 text-sm font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-mariano)]"
              >
                <InstagramLogoIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Instagram
              </a>
            )}
            {youtubeUrl && (
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-ouro-claro)] px-3.5 py-2 text-sm font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-mariano)]"
              >
                <YoutubeLogoIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                YouTube
              </a>
            )}
          </div>
          <p className="pt-2 text-sm text-[var(--color-branco)]">
            Mantido por voluntários da Pastoral da Comunicação (Pascom).
          </p>
          <p className="text-sm text-[var(--color-ouro-claro)]">
            Referência visual dos cartazes: João Ribeiro (Designer Católico).
          </p>
        </div>
      </div>
    </footer>
  );
}
