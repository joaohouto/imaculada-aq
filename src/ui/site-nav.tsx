"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CaretDownIcon, ListIcon, XIcon } from "@phosphor-icons/react";

const PARISH_SUBITEMS = [
  { href: "/a-paroquia/historia", label: "Nossa História" },
  { href: "/tour-360", label: "Tour Virtual 360°" },
  { href: "/a-paroquia/paroco", label: "Párocos e Clero" },
  { href: "/comunidades", label: "Comunidades" },
  { href: "/pastorais", label: "Pastorais e Movimentos" },
  { href: "/sacramentos", label: "Sacramentos e Exéquias" },
  { href: "/abimc", label: "ABIMC" },
] as const;

export interface SiteNavProps {
  readonly inverted?: boolean;
}

export function SiteNav({ inverted = false }: SiteNavProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [parishOpen, setParishOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setParishOpen(false);
        setMobileOpen(false);
      }
    }
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setParishOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const linkClass = (href: string) =>
    `inline-flex min-h-11 items-center px-3 py-2 text-base font-semibold transition-colors ${
      inverted
        ? pathname === href
          ? "border-b-2 border-[var(--color-ouro-claro)] text-[var(--color-branco)]"
          : "rounded-[var(--radius-field)] text-[var(--color-branco)]/90 hover:bg-[var(--color-branco)]/15 hover:text-[var(--color-branco)]"
        : pathname === href
          ? "rounded-[var(--radius-field)] bg-[var(--color-pedra)] text-[var(--color-azul-profundo)]"
          : "rounded-[var(--radius-field)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
    }`;

  return (
    <div className="flex items-center">
      {/* Navegação desktop */}
      <nav
        aria-label="Navegação principal"
        className="hidden items-center gap-1 md:flex"
      >
        <Link href="/" className={linkClass("/")}>
          Início
        </Link>

        <Link href="/horarios" className={linkClass("/horarios")}>
          Horários
        </Link>

        <Link href="/transmissao" className={linkClass("/transmissao")}>
          Transmissão
        </Link>

        <Link href="/calendario" className={linkClass("/calendario")}>
          Calendário
        </Link>

        <Link href="/fotos" className={linkClass("/fotos")}>
          Fotos
        </Link>

        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            aria-expanded={parishOpen}
            aria-controls="menu-a-paroquia"
            onClick={() => setParishOpen((prev) => !prev)}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold transition-colors ${
              inverted
                ? "text-[var(--color-branco)] hover:bg-[var(--color-branco)]/15"
                : "text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
            }`}
          >
            A Paróquia
            <CaretDownIcon
              aria-hidden="true"
              className={`size-4 transition-transform duration-150 ease-[var(--ease-out)] ${parishOpen ? "rotate-180" : ""}`}
            />
          </button>

          {parishOpen && (
            <div
              id="menu-a-paroquia"
              className="menu-popover-enter absolute right-0 z-40 mt-2 w-60 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-2 shadow-lg"
            >
              {PARISH_SUBITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setParishOpen(false)}
                  className="flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link href="/contato" className={linkClass("/contato")}>
          Contato
        </Link>
      </nav>

      {/* Botão menu móvel */}
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="menu-movel"
        aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
        onClick={() => setMobileOpen((prev) => !prev)}
        className={`inline-flex size-11 cursor-pointer items-center justify-center rounded-[var(--radius-field)] border transition-colors md:hidden ${
          inverted
            ? "border-[var(--color-branco)]/50 text-[var(--color-branco)] hover:bg-[var(--color-branco)]/15"
            : "border-[var(--color-borda)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
        }`}
      >
        {mobileOpen ? (
          <XIcon aria-hidden="true" weight="light" className="size-6" />
        ) : (
          <ListIcon aria-hidden="true" weight="light" className="size-6" />
        )}
      </button>

      {/* Menu móvel */}
      {mobileOpen && (
        <nav
          id="menu-movel"
          aria-label="Menu móvel"
          className="mobile-menu-enter fixed inset-x-0 top-[77px] z-40 border-b border-[var(--color-borda)] bg-[var(--color-marfim)] px-4 py-4 shadow-md md:hidden"
        >
          <ul className="flex flex-col gap-1">
            <li>
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                Início
              </Link>
            </li>
            <li>
              <Link
                href="/horarios"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                Horários
              </Link>
            </li>
            <li>
              <Link
                href="/calendario"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                Calendário
              </Link>
            </li>
            <li>
              <Link
                href="/fotos"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                Fotos
              </Link>
            </li>
            {PARISH_SUBITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/contato"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                Contato
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
