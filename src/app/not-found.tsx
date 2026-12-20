import Link from "next/link";
import {
  ChurchIcon,
  ClockIcon,
  HouseIcon,
  PhoneIcon,
} from "@phosphor-icons/react/dist/ssr";
import { ArchFrame } from "@/ui/arch-frame";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-24">
      <ArchFrame className="mx-auto max-w-2xl bg-[var(--color-branco)] px-6 py-12 sm:px-10 sm:py-16">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-none border-2 border-[var(--color-dourado)] bg-[var(--color-azul-profundo)] text-[var(--color-ouro-claro)]">
          <ChurchIcon aria-hidden="true" weight="light" className="size-8" />
        </div>

        <p className="text-sm font-bold uppercase tracking-widest text-[var(--color-ouro-texto)]">
          Erro 404
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-title)] text-3xl font-semibold text-[var(--color-azul-profundo)] sm:text-4xl">
          Página não encontrada
        </h1>
        <p className="mx-auto mt-4 max-w-[46ch] text-base leading-relaxed text-[var(--color-tinta-suave)]">
          O endereço que você procurou não existe ou foi movido. Use os atalhos
          abaixo para encontrar o que precisa na paróquia.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-6 py-2.5 text-base font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
          >
            <HouseIcon aria-hidden="true" weight="light" className="size-5" />
            Voltar ao início
          </Link>
          <Link
            href="/horarios"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-azul-mariano)] bg-[var(--color-branco)] px-5 py-2.5 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
          >
            <ClockIcon aria-hidden="true" weight="light" className="size-5" />
            Ver horários
          </Link>
          <Link
            href="/contato"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-5 py-2.5 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
          >
            <PhoneIcon aria-hidden="true" weight="light" className="size-5" />
            Contato
          </Link>
        </div>
      </ArchFrame>
    </section>
  );
}
