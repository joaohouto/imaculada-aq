import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <section className="mx-auto max-w-xl space-y-4 px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold">Acesso não autorizado (403)</h1>
      <p className="text-[var(--color-tinta-suave)]">
        O seu papel atual não tem permissão para acessar este recurso.
      </p>
      <Link
        href="/painel"
        className="inline-flex min-h-11 items-center rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-5 py-2.5 font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
      >
        Voltar ao início do painel
      </Link>
    </section>
  );
}
