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
          <span className="flex flex-col">
            <span className="text-sm text-[var(--color-tinta-suave)]">
              Paróquia Nossa Senhora
            </span>
            <span className="text-base font-semibold leading-1.1 tracking-thighter text-[var(--color-azul-profundo)] sm:text-lg">
              Imaculada Conceição
            </span>
            <span className="text-sm text-[var(--color-tinta-suave)]">
              Aquidauana/MS
            </span>
          </span>
        </Link>

        <SiteNav />
      </div>
    </header>
  );
}
