import Link from "next/link";
import {
  BroadcastIcon,
  CalendarBlankIcon,
  ClockCounterClockwiseIcon,
  ClockIcon,
  GearIcon,
  UsersIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";

export default async function PanelDashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    return null;
  }

  const canManageSchedules = can(user, "read", { type: "schedule" });
  const canManageLivestream = can(user, "read", {
    type: "livestream_override",
  });
  const canManageAgenda =
    can(user, "read", { type: "event" }) ||
    (user.role === "coordinator" && user.pastoralIds.length > 0);
  const canManageUsers = can(user, "read", { type: "user" });
  const canManageSettings = can(user, "read", { type: "site_settings" });
  const canViewAudit = can(user, "read", { type: "audit_log" });

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Olá, {user.name}</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Escolha uma área no menu para gerenciar o conteúdo da paróquia
          conforme o seu papel.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {canManageSchedules && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <ClockIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Horários e exceções
              </CardTitle>
              <CardDescription>
                Missas, confissões, secretaria, visitação e horários especiais
                por período.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/painel/horarios"
                className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Gerenciar horários
              </Link>
            </CardContent>
          </Card>
        )}

        {canManageLivestream && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <BroadcastIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Transmissão ao vivo
              </CardTitle>
              <CardDescription>
                Marcar ou desfazer aviso de cancelamento da transmissão.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/painel/transmissao"
                className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Gerenciar transmissão
              </Link>
            </CardContent>
          </Card>
        )}

        {canManageAgenda && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <CalendarBlankIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Agenda paroquial
              </CardTitle>
              <CardDescription>
                Séries de eventos anuais, edições confirmadas e preparação do
                próximo ano.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/painel/agenda"
                className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Gerenciar agenda
              </Link>
            </CardContent>
          </Card>
        )}

        {canManageUsers && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <UsersIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Usuários e acessos
              </CardTitle>
              <CardDescription>
                Convidar membros da equipe, definir papéis e desativar contas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/painel/usuarios"
                className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Abrir gestão de usuários
              </Link>
            </CardContent>
          </Card>
        )}

        {canManageSettings && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <GearIcon aria-hidden="true" weight="bold" className="size-5" />
                Configurações do site
              </CardTitle>
              <CardDescription>
                Contatos da secretaria, redes sociais, canal do YouTube e janela
                de transmissão.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/painel/configuracoes"
                className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Abrir configurações
              </Link>
            </CardContent>
          </Card>
        )}

        {canViewAudit && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <ClockCounterClockwiseIcon
                  aria-hidden="true"
                  weight="bold"
                  className="size-5"
                />
                Log de auditoria
              </CardTitle>
              <CardDescription>
                Acompanhe alterações de conteúdo, acessos negados e eventos do
                painel.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/painel/auditoria"
                className="inline-flex min-h-11 items-center font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
              >
                Consultar log de auditoria
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}
