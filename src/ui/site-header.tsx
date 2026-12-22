"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SiteNav } from "./site-nav";

type HeaderScrollMode =
  "static" | "docked-hidden-instant" | "docked-hidden" | "docked-visible";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const headerRef = useRef<HTMLElement>(null);
  const headerHeightRef = useRef(80);
  const [headerHeight, setHeaderHeight] = useState(80);
  const [scrollMode, setScrollMode] = useState<HeaderScrollMode>("static");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const measure = () => {
      const h = headerRef.current?.offsetHeight;
      if (h && h > 0) {
        headerHeightRef.current = h;
        setHeaderHeight(h);
      }
    };

    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    function onScroll() {
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollYRef.current;
      const threshold = Math.max(headerHeightRef.current, 72) + 24;

      setScrollMode((prev) => {
        if (currentY <= 8) {
          return "static";
        }
        if (prev === "static") {
          return currentY > threshold ? "docked-hidden-instant" : "static";
        }
        if (delta < -6) {
          return "docked-visible";
        }
        if (delta > 6) {
          return prev === "docked-visible"
            ? "docked-hidden"
            : "docked-hidden-instant";
        }
        return prev;
      });

      lastScrollYRef.current = currentY;
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const isDocked = scrollMode !== "static";
  const isTransparentHero = isHome && !isDocked && !mobileMenuOpen;
  const headerMotionClass =
    mobileMenuOpen || scrollMode === "docked-visible"
      ? "fixed inset-x-0 top-0 pointer-events-auto translate-y-0 opacity-100 transition-[translate,opacity,background-color,border-color,box-shadow] duration-[300ms] ease-[var(--ease-drawer)]"
      : scrollMode === "docked-hidden"
        ? "fixed inset-x-0 top-0 pointer-events-none -translate-y-full opacity-0 transition-[translate,opacity] duration-[220ms] ease-[var(--ease-out)]"
        : scrollMode === "docked-hidden-instant"
          ? "fixed inset-x-0 top-0 pointer-events-none -translate-y-full opacity-0 transition-none"
          : isHome
            ? "absolute inset-x-0 top-0 translate-y-0 opacity-100 transition-[background-color,border-color] duration-200 ease-[var(--ease-out)]"
            : "relative top-auto translate-y-0 opacity-100";

  return (
    <>
      {!isHome && isDocked && (
        <div aria-hidden="true" style={{ height: headerHeight }} />
      )}
      <header
        ref={headerRef}
        data-surface={isTransparentHero ? "dark" : undefined}
        className={`z-40 w-full ${
          isTransparentHero
            ? "border-b-0 bg-gradient-to-b from-black/60 via-black/25 to-transparent"
            : "border-b border-[var(--color-borda)] bg-[var(--color-marfim)]/95 shadow-xs backdrop-blur-md"
        } ${headerMotionClass}`}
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
            className="inline-flex min-h-11 items-center pr-2 text-left no-underline"
          >
            <span
              aria-hidden="true"
              className={`block aspect-[2310/406] h-10 max-w-[230px] shrink-0 transition-[background-color,opacity] duration-200 ease-[var(--ease-out)] sm:h-12 sm:max-w-[280px] ${
                isTransparentHero
                  ? "bg-[var(--color-branco)] opacity-95"
                  : "bg-[var(--color-azul-profundo)]"
              }`}
              style={{
                maskImage: "url(/logo-header.svg)",
                maskRepeat: "no-repeat",
                maskPosition: "left center",
                maskSize: "contain",
                WebkitMaskImage: "url(/logo-header.svg)",
                WebkitMaskRepeat: "no-repeat",
                WebkitMaskPosition: "left center",
                WebkitMaskSize: "contain",
              }}
            />
            <span className="sr-only">
              Paróquia Nossa Senhora da Imaculada Conceição — Início
            </span>
          </Link>

          <SiteNav
            inverted={isTransparentHero}
            onMobileOpenChange={setMobileMenuOpen}
          />
        </div>
      </header>
    </>
  );
}
