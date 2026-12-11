import Link from "next/link";

function TwinTowersMark() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 40 40"
      className="size-9 shrink-0 text-[var(--color-azul-profundo)]"
      fill="none"
    >
      {/* Placeholder geométrico das duas torres da Matriz — TODO(design): substituir pelo brasão oficial */}
      <path
        d="M8 35V16L12 9L16 16V35H8ZM24 35V16L28 9L32 16V35H24ZM16 35V22C16 19.8 17.8 18 20 18C22.2 18 24 19.8 24 22V35H16Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 5V9M10.5 6.8H13.5M28 5V9M26.5 6.8H29.5"
        stroke="var(--color-dourado)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-[var(--color-borda)] bg-[var(--color-marfim)]">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-[var(--radius-field)] focus:bg-[var(--color-azul-profundo)] focus:px-4 focus:py-2 focus:text-base focus:font-semibold focus:text-[var(--color-branco)]"
      >
        Pular para o conteúdo
      </a>

      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-3 rounded-[var(--radius-field)] py-1 pr-2 text-left no-underline"
        >
          <TwinTowersMark />
          <span className="flex flex-col leading-tight">
            <span className="font-[family-name:var(--font-title)] text-base font-semibold tracking-wide text-[var(--color-azul-profundo)] sm:text-lg">
              Imaculada Conceição
            </span>
            <span className="text-sm text-[var(--color-tinta-suave)]">
              Aquidauana · MS
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="flex items-center gap-2"
        >
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
          >
            Início
          </Link>
        </nav>
      </div>
    </header>
  );
}
