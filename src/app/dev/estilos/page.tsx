import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowRightIcon,
  BellIcon,
  CalendarBlankIcon,
  TrashIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { ArchFrame } from "@/ui/arch-frame";
import { COLORS, DECORATIVE_ONLY, TEXT_PAIRS } from "@/ui/tokens";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Estilos e tokens (desenvolvimento)",
  robots: {
    index: false,
    follow: false,
  },
};

function isDevStylesAllowed(): boolean {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }
  return process.env.E2E_FAKE_AUTH === "true";
}

export default function DevStylesPage() {
  if (!isDevStylesAllowed()) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <header className="space-y-3 border-b border-[var(--color-borda)] pb-6">
        <h1 className="text-3xl font-semibold uppercase tracking-wide">
          Estilos e tokens visuais
        </h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Página de verificação visual e de acessibilidade (bloqueada em
          produção). Todos os valores são provisórios até a confirmação final de
          identidade.
        </p>
      </header>

      <section aria-labelledby="sec-tipografia" className="space-y-4">
        <h2 id="sec-tipografia" className="text-2xl font-semibold">
          Tipografia e acentuação
        </h2>
        <div className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-6">
          <div>
            <p className="text-sm font-semibold text-[var(--color-tinta-suave)]">
              Título (Cinzel — provisório)
            </p>
            <p className="font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]">
              Conceição, Ação, Pão, Às 19h30, Exéquias, ÁÉÍÓÚ ÃÕ Ç
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--color-tinta-suave)]">
              Corpo (Nunito — provisório, 18px)
            </p>
            <p className="max-w-[68ch] text-lg text-[var(--color-tinta)]">
              Conceição, Ação, Pão, Às 19h30, Exéquias, ÁÉÍÓÚ ÃÕ Ç. Venha rezar
              conosco na Matriz em Aquidauana-MS.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--color-tinta-suave)]">
              Destaque (Kaushan Script — provisório, só palavras curtas)
            </p>
            <p className="font-[family-name:var(--font-accent)] text-2xl text-[var(--color-azul-mariano)]">
              Conceição, Ação, Pão, Às 19h30, Exéquias, ÁÉÍÓÚ ÃÕ Ç
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="sec-cores" className="space-y-4">
        <h2 id="sec-cores" className="text-2xl font-semibold">
          Pares de contraste autorizados (WCAG AA)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEXT_PAIRS.map((pair) => (
            <div
              key={pair.label}
              className="rounded-[var(--radius-card)] border border-[var(--color-borda)] p-4"
              style={{
                backgroundColor: COLORS[pair.background],
                color: COLORS[pair.foreground],
              }}
            >
              <p
                className={
                  pair.largeTextOnly
                    ? "text-xl font-bold"
                    : "text-base font-semibold"
                }
              >
                {pair.label}
              </p>
              <p
                className={
                  pair.largeTextOnly ? "text-lg font-semibold" : "text-sm"
                }
              >
                {COLORS[pair.foreground]} sobre {COLORS[pair.background]}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2 pt-4">
          <h3 className="text-xl font-semibold">
            Tokens somente decorativos (proibidos como texto)
          </h3>
          <div className="flex flex-wrap gap-4">
            {DECORATIVE_ONLY.map((token) => (
              <div
                key={token}
                className="flex items-center gap-3 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-4 py-3"
              >
                <span
                  aria-hidden="true"
                  className="size-6 rounded-full border border-[var(--color-borda)]"
                  style={{ backgroundColor: COLORS[token] }}
                />
                <span className="text-sm font-semibold text-[var(--color-tinta)]">
                  {token} ({COLORS[token]})
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="sec-botoes" className="space-y-4">
        <h2 id="sec-botoes" className="text-2xl font-semibold">
          Botões (shadcn/ui + Phosphor Icons)
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button">
            <CalendarBlankIcon aria-hidden="true" weight="light" />
            Ver agenda
          </Button>
          <Button type="button" variant="outline">
            <BellIcon aria-hidden="true" weight="light" />
            Criar aviso
          </Button>
          <Button type="button" variant="secondary">
            Salvar rascunho
          </Button>
          <Button type="button" variant="ghost">
            Cancelar
          </Button>
          <Button type="button" variant="destructive">
            <TrashIcon aria-hidden="true" weight="light" />
            Arquivar
          </Button>
          <Button type="button" variant="link">
            Ler notícia completa
            <ArrowRightIcon aria-hidden="true" weight="light" />
          </Button>
          <Button type="button" disabled>
            Desabilitado
          </Button>
        </div>
      </section>

      <section aria-labelledby="sec-arco" className="space-y-4">
        <h2 id="sec-arco" className="text-2xl font-semibold">
          Moldura em arco ogival (ArchFrame)
        </h2>
        <div className="flex flex-wrap items-end gap-8">
          <ArchFrame className="h-64 w-48">
            <div className="flex h-full w-full items-center justify-center bg-[var(--color-azul-profundo)] p-4 text-center text-[var(--color-branco)]">
              <span className="font-[family-name:var(--font-title)] text-lg">
                Com filete dourado
              </span>
            </div>
          </ArchFrame>
          <ArchFrame framed={false} className="h-64 w-48">
            <div className="flex h-full w-full items-center justify-center bg-[var(--color-pedra)] p-4 text-center text-[var(--color-azul-profundo)]">
              <span className="font-[family-name:var(--font-title)] text-lg">
                Sem filete
              </span>
            </div>
          </ArchFrame>
        </div>
      </section>

      <section
        aria-labelledby="sec-foco-escuro"
        data-surface="dark"
        className="space-y-4 rounded-[var(--radius-card)] bg-[var(--color-azul-profundo)] p-6 text-[var(--color-branco)]"
      >
        <h2
          id="sec-foco-escuro"
          className="text-2xl font-semibold text-[var(--color-branco)]"
        >
          Foco visível em fundo escuro
        </h2>
        <p className="text-[var(--color-ouro-claro)]">
          Navegue com Tab para confirmar o anel de foco em ouro-claro sobre
          azul-profundo.
        </p>
        <div className="flex flex-wrap gap-4">
          <a
            href="#sec-tipografia"
            className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 font-semibold text-[var(--color-branco)] underline underline-offset-4"
          >
            Voltar à tipografia
          </a>
          <a
            href="#sec-cores"
            className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 font-semibold text-[var(--color-ouro-claro)] underline underline-offset-4"
          >
            Voltar às cores
          </a>
        </div>
      </section>
    </div>
  );
}
