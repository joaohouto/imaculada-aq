import Link from "next/link";
import { SiteNav } from "./site-nav";

export function SiteHeader() {
  return (
    <header className="relative border-b border-[var(--color-borda)] bg-[var(--color-marfim)]">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-[var(--radius-field)] focus:bg-[var(--color-azul-profundo)] focus:px-4 focus:py-2 focus:text-base focus:font-semibold focus:text-[var(--color-branco)]"
      >
        Pular para o conteúdo
      </a>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-3 rounded-[var(--radius-field)] py-1 pr-2 text-left no-underline"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icon.svg"
            alt=""
            aria-hidden="true"
            width={48}
            height={43}
            className="h-11 w-auto shrink-0 object-contain sm:h-12"
          />
          <span className="flex flex-col">
            <span className="text-[11px] leading-tight font-medium tracking-[0.06em] text-[var(--color-tinta-suave)] uppercase">
              Paróquia Nossa Senhora da
            </span>
            <span className="font-heading text-base leading-tight font-semibold tracking-tight text-[var(--color-azul-profundo)] sm:text-lg">
              Imaculada Conceição
            </span>
            <span className="text-xs leading-tight text-[var(--color-tinta-suave)]">
              Aquidauana · MS
            </span>
          </span>
        </Link>

        <SiteNav />
      </div>
    </header>
  );
}
