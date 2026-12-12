import Link from "next/link";
import type { ReactNode } from "react";
import {
  BellIcon,
  CalendarBlankIcon,
  CameraIcon,
  ChurchIcon,
  ClockCounterClockwiseIcon,
  ClockIcon,
  CrossIcon,
  GearIcon,
  HouseIcon,
  ImagesIcon,
  LinkSimpleIcon,
  NewspaperIcon,
  SignOutIcon,
  UsersIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { UserAvatar } from "@/ui/user-avatar";

export interface PanelShellUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly avatarUrl?: string;
  readonly role: UserRole;
  readonly status: "invited" | "active" | "disabled";
  readonly pastoralIds: readonly string[];
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  secretary: "Secretaria",
  liturgy: "Liturgia",
  pascom: "Pascom",
  coordinator: "Coordenador",
};

interface NavItem {
  readonly href: string;
  readonly label: string;
  readonly icon:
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
  readonly visible: boolean;
}

export function PanelShell({
  user,
  children,
}: {
  readonly user: PanelShellUser;
  readonly children: ReactNode;
}) {
  const allNavItems: readonly NavItem[] = [
    {
      href: "/painel",
      label: "Início",
      icon: "home",
      visible: true,
    },
    {
      href: "/painel/horarios",
      label: "Horários",
      icon: "schedules",
      visible: can(user, "read", { type: "schedule" }),
    },
    {
      href: "/painel/agenda",
      label: "Agenda",
      icon: "agenda",
      visible:
        can(user, "read", { type: "event" }) ||
        (user.role === "coordinator" && user.pastoralIds.length > 0),
    },
    {
      href: "/painel/noticias",
      label: "Notícias",
      icon: "posts",
      visible:
        can(user, "read", { type: "post" }) ||
        (user.role === "coordinator" && user.pastoralIds.length > 0),
    },
    {
      href: "/painel/fotos",
      label: "Fotos",
      icon: "photos",
      visible:
        can(user, "read", { type: "album" }) ||
        (user.role === "coordinator" && user.pastoralIds.length > 0),
    },
    {
      href: "/painel/midia",
      label: "Mídia",
      icon: "media",
      visible:
        can(user, "read", { type: "media" }) || user.role === "coordinator",
    },
    {
      href: "/painel/avisos",
      label: "Faixa de aviso",
      icon: "banners",
      visible: can(user, "read", { type: "banner" }),
    },
    {
      href: "/painel/links",
      label: "Links",
      icon: "links",
      visible: can(user, "read", { type: "link_item" }),
    },
    {
      href: "/painel/comunidades",
      label: "Comunidades",
      icon: "communities",
      visible: can(user, "read", { type: "community" }),
    },
    {
      href: "/painel/pastorais",
      label: "Pastorais",
      icon: "pastorals",
      visible:
        can(user, "read", { type: "pastoral" }) ||
        (user.role === "coordinator" && user.pastoralIds.length > 0),
    },
    {
      href: "/painel/clero",
      label: "Clero",
      icon: "clergy",
      visible: can(user, "read", { type: "clergy" }),
    },
    {
      href: "/painel/usuarios",
      label: "Usuários",
      icon: "users",
      visible: can(user, "read", { type: "user" }),
    },
    {
      href: "/painel/configuracoes",
      label: "Configurações",
      icon: "settings",
      visible: can(user, "read", { type: "site_settings" }),
    },
    {
      href: "/painel/auditoria",
      label: "Auditoria",
      icon: "audit",
      visible: can(user, "read", { type: "audit_log" }),
    },
  ];
  const navItems = allNavItems.filter((item) => item.visible);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] px-5 py-4">
        <div className="flex items-center gap-3.5">
          <UserAvatar
            name={user.name}
            avatarUrl={user.avatarUrl}
            size="lg"
            className="ring-2 ring-[var(--color-dourado)]"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)]">
                Painel Paroquial
              </span>
              <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
            </div>
            <p className="text-sm text-[var(--color-tinta-suave)]">
              {user.name} · {user.email}
            </p>
          </div>
        </div>

        <form action="/api/auth/logout" method="post">
          <Button type="submit" variant="outline" size="sm">
            <SignOutIcon aria-hidden="true" weight="light" />
            Sair
          </Button>
        </form>
      </div>

      <div className="grid gap-8 md:grid-cols-12">
        <aside className="md:col-span-3">
          <nav
            aria-label="Menu do painel"
            className="flex flex-row flex-wrap gap-2 md:flex-col"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-[var(--radius-field)] border border-transparent px-3.5 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:border-[var(--color-borda)] hover:bg-[var(--color-pedra)]"
              >
                {item.icon === "home" && (
                  <HouseIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "schedules" && (
                  <ClockIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "agenda" && (
                  <CalendarBlankIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "posts" && (
                  <NewspaperIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "photos" && (
                  <CameraIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "media" && (
                  <ImagesIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "banners" && (
                  <BellIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "links" && (
                  <LinkSimpleIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "communities" && (
                  <ChurchIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "pastorals" && (
                  <UsersThreeIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "clergy" && (
                  <CrossIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "users" && (
                  <UsersIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "settings" && (
                  <GearIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.icon === "audit" && (
                  <ClockCounterClockwiseIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-5"
                  />
                )}
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="md:col-span-9">{children}</div>
      </div>
    </div>
  );
}
