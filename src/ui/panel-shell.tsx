import type { ReactNode } from "react";
import { SignOutIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { PanelNav, type PanelNavIcon, type PanelNavItem } from "@/ui/panel-nav";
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

interface NavItemConfig {
  readonly href: string;
  readonly label: string;
  readonly icon: PanelNavIcon;
  readonly visible: boolean;
}

export function PanelShell({
  user,
  children,
}: {
  readonly user: PanelShellUser;
  readonly children: ReactNode;
}) {
  const allNavItems: readonly NavItemConfig[] = [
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

  const navItems: readonly PanelNavItem[] = allNavItems
    .filter((item) => item.visible)
    .map(({ href, label, icon }) => ({ href, label, icon }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-[var(--color-borda)] bg-[var(--color-pedra)] px-5 py-4 md:mb-8">
        <div className="flex items-center gap-3.5">
          <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size="lg" />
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

      <div className="grid gap-6 md:grid-cols-12 md:gap-8">
        <aside className="md:col-span-3">
          <PanelNav items={navItems} />
        </aside>

        <div className="md:col-span-9">{children}</div>
      </div>
    </div>
  );
}
