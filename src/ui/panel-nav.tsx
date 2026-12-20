"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BellIcon,
  CalendarBlankIcon,
  CameraIcon,
  CaretDownIcon,
  ChurchIcon,
  ClockCounterClockwiseIcon,
  ClockIcon,
  CrossIcon,
  GearIcon,
  HouseIcon,
  ImagesIcon,
  LinkSimpleIcon,
  NewspaperIcon,
  UsersIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";

export type PanelNavIcon =
  | "home"
  | "schedules"
  | "agenda"
  | "posts"
  | "photos"
  | "media"
  | "banners"
  | "links"
  | "communities"
  | "pastorals"
  | "clergy"
  | "users"
  | "settings"
  | "audit";

export interface PanelNavItem {
  readonly href: string;
  readonly label: string;
  readonly icon: PanelNavIcon;
}

function renderIcon(icon: PanelNavIcon) {
  const props = {
    "aria-hidden": true as const,
    weight: "light" as const,
    className: "size-5 shrink-0",
  };
  switch (icon) {
    case "home":
      return <HouseIcon {...props} />;
    case "schedules":
      return <ClockIcon {...props} />;
    case "agenda":
      return <CalendarBlankIcon {...props} />;
    case "posts":
      return <NewspaperIcon {...props} />;
    case "photos":
      return <CameraIcon {...props} />;
    case "media":
      return <ImagesIcon {...props} />;
    case "banners":
      return <BellIcon {...props} />;
    case "links":
      return <LinkSimpleIcon {...props} />;
    case "communities":
      return <ChurchIcon {...props} />;
    case "pastorals":
      return <UsersThreeIcon {...props} />;
    case "clergy":
      return <CrossIcon {...props} />;
    case "users":
      return <UsersIcon {...props} />;
    case "settings":
      return <GearIcon {...props} />;
    case "audit":
      return <ClockCounterClockwiseIcon {...props} />;
  }
}

function isActiveItem(pathname: string, href: string): boolean {
  if (href === "/painel") {
    return pathname === "/painel";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PanelNav({
  items,
}: {
  readonly items: readonly PanelNavItem[];
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const activeItem =
    items.find((item) => isActiveItem(pathname, item.href)) ?? items[0];

  return (
    <nav aria-label="Menu do painel">
      {/* Mobile: seletor recolhível + grade uniforme em 2 colunas */}
      <div className="md:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="panel-nav-mobile"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 border border-[var(--color-borda)] bg-[var(--color-branco)] px-4 py-2.5 text-left font-semibold text-[var(--color-azul-profundo)] transition-colors hover:bg-[var(--color-pedra)]"
        >
          <span className="flex items-center gap-2.5">
            {activeItem && renderIcon(activeItem.icon)}
            <span>{activeItem?.label ?? "Menu do painel"}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-tinta-suave)]">
            <span>{mobileOpen ? "Fechar" : "Menu"}</span>
            <CaretDownIcon
              aria-hidden="true"
              weight="regular"
              className={`size-4 transition-transform duration-150 ${
                mobileOpen ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>

        {mobileOpen && (
          <ul
            id="panel-nav-mobile"
            className="grid grid-cols-2 gap-1.5 border border-t-0 border-[var(--color-borda)] bg-[var(--color-branco)] p-2"
          >
            {items.map((item) => {
              const active = isActiveItem(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-11 items-center gap-2 border px-3 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] text-[var(--color-azul-profundo)]"
                        : "border-transparent text-[var(--color-azul-profundo)] hover:border-[var(--color-borda)] hover:bg-[var(--color-pedra)]"
                    }`}
                  >
                    {renderIcon(item.icon)}
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Desktop: lista lateral vertical */}
      <ul className="hidden flex-col gap-1 md:flex">
        {items.map((item) => {
          const active = isActiveItem(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2.5 border px-3.5 py-2 text-base font-semibold transition-colors ${
                  active
                    ? "border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] text-[var(--color-azul-profundo)]"
                    : "border-transparent text-[var(--color-azul-profundo)] hover:border-[var(--color-borda)] hover:bg-[var(--color-pedra)]"
                }`}
              >
                {renderIcon(item.icon)}
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
