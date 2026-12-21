"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SiteNav } from "./site-nav";

type DesktopHeaderMode =
  "static" | "docked-hidden-instant" | "docked-hidden" | "docked-visible";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const headerRef = useRef<HTMLElement>(null);
  const headerHeightRef = useRef(80);
  const [headerHeight, setHeaderHeight] = useState(80);
  const [desktopMode, setDesktopMode] = useState<DesktopHeaderMode>("static");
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

      setDesktopMode((prev) => {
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

  const isDocked = desktopMode !== "static";
  const isTransparentHero = isHome && !isDocked && !mobileMenuOpen;
  const desktopMotionClass =
    mobileMenuOpen || desktopMode === "docked-visible"
      ? "md:fixed md:inset-x-0 md:top-0 md:pointer-events-auto md:translate-y-0 md:opacity-100 md:transition-[translate,opacity,background-color,border-color,box-shadow] md:duration-[300ms] md:ease-[var(--ease-drawer)]"
      : desktopMode === "docked-hidden"
        ? "md:fixed md:inset-x-0 md:top-0 md:pointer-events-none md:-translate-y-full md:opacity-0 md:transition-[translate,opacity] md:duration-[220ms] md:ease-[var(--ease-out)]"
        : desktopMode === "docked-hidden-instant"
          ? "md:fixed md:inset-x-0 md:top-0 md:pointer-events-none md:-translate-y-full md:opacity-0 md:transition-none"
          : isHome
            ? "md:absolute md:inset-x-0 md:top-0 md:translate-y-0 md:opacity-100 md:transition-[background-color,border-color] md:duration-200 md:ease-[var(--ease-out)]"
            : "md:relative md:top-auto md:translate-y-0 md:opacity-100";

  return (
    <>
      {!isHome && isDocked && (
        <div
          aria-hidden="true"
          className="hidden md:block"
          style={{ height: headerHeight }}
        />
      )}
      <header
        ref={headerRef}
        data-surface={isTransparentHero ? "dark" : undefined}
        className={`z-40 w-full transition-[background-color,border-color,box-shadow] duration-200 ease-[var(--ease-out)] ${
          isHome
            ? isTransparentHero
              ? "fixed inset-x-0 top-0 border-b-0 bg-gradient-to-b from-[var(--color-azul-profundo)]/70 via-[var(--color-azul-profundo)]/30 to-transparent"
              : "fixed inset-x-0 top-0 border-b border-[var(--color-borda)] bg-[var(--color-marfim)]/95 shadow-xs backdrop-blur-md"
            : "sticky top-0 border-b border-[var(--color-borda)] bg-[var(--color-marfim)]/95 backdrop-blur-md"
        } ${desktopMotionClass}`}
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
            className="inline-flex min-h-11 items-center gap-3 pr-2 text-left no-underline"
          >
            <Image
              src="/icon-mark.png"
              alt=""
              aria-hidden="true"
              width={64}
              height={64}
              sizes="64px"
              priority
              className={`mt-0.5 h-12 w-auto shrink-0 object-contain transition-[filter,opacity] duration-200 ease-[var(--ease-out)] sm:h-13 ${
                isTransparentHero ? "brightness-0 invert opacity-90" : ""
              }`}
            />
            <span className="flex flex-col space-y-1">
              <span
                className={`flex flex-col font-[family-name:var(--font-title)] text-lg leading-2 font-semibold transition-colors ${
                  isTransparentHero
                    ? "text-[var(--color-branco)]"
                    : "text-[var(--color-azul-profundo)]"
                }`}
              >
                <span className="text-sm">Paróquia Nossa Senhora da </span>
                <span>Imaculada Conceição</span>
              </span>
            </span>
            <span className="sr-only"> — Início</span>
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
