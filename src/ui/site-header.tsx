"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteNav } from "./site-nav";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const isTransparentHero = isHome && !scrolled;

  return (
    <header
      data-surface={isTransparentHero ? "dark" : undefined}
      className={`z-40 w-full transition-[background-color,border-color,box-shadow] duration-200 ease-[var(--ease-out)] ${
        isHome
          ? isTransparentHero
            ? "fixed inset-x-0 top-0 border-b border-transparent bg-gradient-to-b from-[var(--color-azul-profundo)]/70 via-[var(--color-azul-profundo)]/30 to-transparent"
            : "fixed inset-x-0 top-0 border-b border-[var(--color-borda)] bg-[var(--color-marfim)]/95 shadow-xs backdrop-blur-md"
          : "sticky top-0 border-b border-[var(--color-borda)] bg-[var(--color-marfim)]/95 backdrop-blur-md"
      }`}
    >
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-[var(--radius-field)] focus:bg-[var(--color-azul-profundo)] focus:px-4 focus:py-2 focus:text-base focus:font-semibold focus:text-[var(--color-branco)]"
      >
        Pular para o conteúdo
      </a>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] pr-2 text-left no-underline"
        >
          <Image
            src="/imaculada-logo.svg"
            alt="Paróquia Nossa Senhora da Imaculada Conceição — Aquidauana, MS"
            width={959}
            height={437}
            priority
            className={`h-12 w-auto shrink-0 object-contain transition-[filter,opacity] duration-200 ease-[var(--ease-out)] sm:h-14 ${
              isTransparentHero ? "brightness-0 invert" : ""
            }`}
          />
        </Link>

        <SiteNav inverted={isTransparentHero} />
      </div>
    </header>
  );
}
