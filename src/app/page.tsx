import { CalendarBlankIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { ArchFrame } from "@/ui/arch-frame";

export default function HomePage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid items-center gap-10 md:grid-cols-12">
        <div className="space-y-5 md:col-span-7">
          <h1 className="text-3xl font-semibold uppercase tracking-wide sm:text-4xl">
            Paróquia Nossa Senhora da Imaculada Conceição
          </h1>
          <p className="max-w-[68ch] text-lg text-[var(--color-tinta)]">
            Aquidauana-MS · Diocese de Jardim. Em breve você encontrará aqui os
            horários de missas e confissões, a agenda paroquial, as notícias, as
            fotos e a transmissão das celebrações.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="button">
              <ClockIcon aria-hidden="true" weight="bold" />
              Horários em breve
            </Button>
            <Button type="button" variant="outline">
              <CalendarBlankIcon aria-hidden="true" weight="bold" />
              Agenda em breve
            </Button>
          </div>
        </div>

        <div className="flex justify-center md:col-span-5">
          <ArchFrame className="h-72 w-56 sm:h-80 sm:w-64">
            <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--color-azul-profundo)] p-6 text-center text-[var(--color-branco)]">
              <span className="font-[family-name:var(--font-accent)] text-2xl text-[var(--color-ouro-claro)]">
                Venha rezar conosco
              </span>
              <span className="mt-2 text-sm text-[var(--color-branco)]">
                Matriz de Aquidauana
              </span>
            </div>
          </ArchFrame>
        </div>
      </div>
    </section>
  );
}
