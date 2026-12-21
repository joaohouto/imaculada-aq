"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CaretDownIcon, ListIcon, XIcon } from "@phosphor-icons/react";

const PARISH_LIFE_MOBILE_ITEMS = [
  { href: "/", label: "Início" },
  { href: "/horarios", label: "Horários" },
  { href: "/transmissao", label: "Transmissão" },
  { href: "/calendario", label: "Calendário" },
  { href: "/noticias", label: "Notícias" },
  { href: "/fotos", label: "Fotos" },
] as const;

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
  readonly onMobileOpenChange?: (open: boolean) => void;
}

export function SiteNav({
  inverted = false,
  onMobileOpenChange,
}: SiteNavProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [parishOpen, setParishOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onMobileOpenChange?.(mobileOpen);
  }, [mobileOpen, onMobileOpenChange]);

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

  const isParishSectionActive = PARISH_SUBITEMS.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  const linkClass = (href: string) =>
    `nav-link-underline relative inline-flex min-h-11 items-center px-3 py-2 text-base font-semibold transition-[color,background-color,scale] duration-[120ms] ease-[var(--ease-out)] active:scale-[0.98] ${
      inverted
        ? pathname === href
          ? "text-[var(--color-branco)]"
          : "text-[var(--color-branco)]/90 hover:text-[var(--color-branco)]"
        : pathname === href
          ? "text-[var(--color-azul-profundo)]"
          : "text-[var(--color-azul-profundo)]/85 hover:text-[var(--color-azul-profundo)]"
    }`;

  const mobileLinkClass = (href: string) =>
    `flex min-h-11 items-center px-3 py-2 text-base font-semibold transition-colors ${
      pathname === href
        ? "bg-[var(--color-pedra)] text-[var(--color-azul-profundo)]"
        : "text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
    }`;

  return (
    <div className="flex items-center">
      {/* Navegação desktop */}
      <nav
        aria-label="Navegação principal"
        className="hidden items-center gap-1 md:flex"
      >
        <Link
          href="/"
          data-active={pathname === "/" ? "true" : undefined}
          className={linkClass("/")}
        >
          Início
        </Link>

        <Link
          href="/horarios"
          data-active={pathname === "/horarios" ? "true" : undefined}
          className={linkClass("/horarios")}
        >
          Horários
        </Link>

        <Link
          href="/transmissao"
          data-active={pathname === "/transmissao" ? "true" : undefined}
          className={linkClass("/transmissao")}
        >
          Transmissão
        </Link>

        <Link
          href="/calendario"
          data-active={pathname === "/calendario" ? "true" : undefined}
          className={linkClass("/calendario")}
        >
          Calendário
        </Link>

        <Link
          href="/fotos"
          data-active={pathname === "/fotos" ? "true" : undefined}
          className={linkClass("/fotos")}
        >
          Fotos
        </Link>

        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            aria-expanded={parishOpen}
            aria-controls="menu-a-paroquia"
            data-active={
              isParishSectionActive || parishOpen ? "true" : undefined
            }
            onClick={() => setParishOpen((prev) => !prev)}
            className={`nav-link-underline relative inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold transition-[color,background-color,scale] duration-[120ms] ease-[var(--ease-out)] active:scale-[0.98] ${
              inverted
                ? "text-[var(--color-branco)]"
                : "text-[var(--color-azul-profundo)]"
            }`}
          >
            A Paróquia
            <CaretDownIcon
              aria-hidden="true"
              className={`size-4 transition-[rotate] duration-150 ease-[var(--ease-out)] ${parishOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div
            id="menu-a-paroquia"
            aria-hidden={!parishOpen}
            inert={!parishOpen || undefined}
            className={`absolute right-0 z-40 mt-2 w-60 origin-top-right rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-2 shadow-lg transition-[opacity,translate,scale] ease-[var(--ease-out)] ${
              parishOpen
                ? "pointer-events-auto translate-y-0 scale-100 opacity-100 duration-[160ms]"
                : "pointer-events-none -translate-y-1 scale-[0.96] opacity-0 duration-[120ms]"
            }`}
          >
            {PARISH_SUBITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setParishOpen(false)}
                className="flex min-h-11 items-center rounded-[var(--radius-field)] px-3 py-2 text-base font-semibold text-[var(--color-azul-profundo)] transition-colors hover:bg-[var(--color-pedra)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <Link
          href="/contato"
          data-active={pathname === "/contato" ? "true" : undefined}
          className={linkClass("/contato")}
        >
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
        className={`relative inline-flex size-11 cursor-pointer items-center justify-center rounded-[var(--radius-field)] border transition-[color,background-color,border-color,scale] duration-[140ms] ease-[var(--ease-out)] active:scale-[0.95] md:hidden ${
          inverted
            ? "border-[var(--color-branco)]/50 text-[var(--color-branco)] hover:bg-[var(--color-branco)]/15"
            : "border-[var(--color-borda)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
        }`}
      >
        <ListIcon
          aria-hidden="true"
          weight="light"
          className={`size-6 transition-[opacity,rotate,scale] duration-[160ms] ease-[var(--ease-out)] ${
            mobileOpen
              ? "rotate-90 scale-75 opacity-0"
              : "rotate-0 scale-100 opacity-100"
          }`}
        />
        <XIcon
          aria-hidden="true"
          weight="light"
          className={`absolute size-6 transition-[opacity,rotate,scale] duration-[160ms] ease-[var(--ease-out)] ${
            mobileOpen
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-75 opacity-0"
          }`}
        />
      </button>

      {/* Menu móvel agrupado por categoria (entrada e saída suaves) */}
      <nav
        id="menu-movel"
        aria-label="Menu móvel"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen || undefined}
        className={`absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-100%)] overflow-y-auto border-b border-[var(--color-borda)] bg-[var(--color-marfim)] px-4 py-4 shadow-md transition-[opacity,translate] md:hidden ${
          mobileOpen
            ? "pointer-events-auto translate-y-0 opacity-100 duration-[220ms] ease-[var(--ease-drawer)]"
            : "pointer-events-none -translate-y-2 opacity-0 duration-[160ms] ease-[var(--ease-out)]"
        }`}
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-tinta-suave)]">
              Vida Paroquial
            </p>
            <ul className="flex flex-col gap-0.5">
              {PARISH_LIFE_MOBILE_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={mobileLinkClass(item.href)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1 border-t border-[var(--color-borda)] pt-4">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-tinta-suave)]">
              A Paróquia
            </p>
            <ul className="flex flex-col gap-0.5">
              {PARISH_SUBITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={mobileLinkClass(item.href)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1 border-t border-[var(--color-borda)] pt-4">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-tinta-suave)]">
              Atendimento
            </p>
            <ul className="flex flex-col gap-0.5">
              <li>
                <Link
                  href="/contato"
                  onClick={() => setMobileOpen(false)}
                  className={mobileLinkClass("/contato")}
                >
                  Contato
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </div>
  );
}
