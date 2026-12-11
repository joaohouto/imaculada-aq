export function SiteFooter() {
  return (
    <footer
      data-surface="dark"
      className="mt-16 border-t-2 border-[var(--color-dourado)] bg-[var(--color-azul-profundo)] text-[var(--color-branco)]"
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6">
        <div className="space-y-2">
          <p className="font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-branco)]">
            Paróquia Nossa Senhora da Imaculada Conceição
          </p>
          <p className="text-base text-[var(--color-ouro-claro)]">
            Aquidauana-MS · Diocese de Jardim
          </p>
        </div>

        <div className="space-y-2 sm:text-right">
          <p className="text-sm text-[var(--color-branco)]">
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
