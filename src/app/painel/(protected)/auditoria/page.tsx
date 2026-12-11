import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AUDIT_ACTIONS } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { listAuditLogs } from "@/server/audit/audit-service";
import { getSessionUser } from "@/server/auth/session";
import { listUsers } from "@/server/services/user-service";
import { DatePicker } from "@/ui/forms/date-picker";
import { FormSelect } from "@/ui/forms/form-select";
import { UserAvatar } from "@/ui/user-avatar";

export const dynamic = "force-dynamic";

function formatAuditDate(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Campo_Grande",
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function buildPageHref(
  params: Record<string, string | undefined>,
  page: number,
): string {
  const query = new URLSearchParams();
  if (params.entityType) query.set("entityType", params.entityType);
  if (params.action) query.set("action", params.action);
  if (params.fromDate) query.set("fromDate", params.fromDate);
  if (params.toDate) query.set("toDate", params.toDate);
  query.set("page", String(page));
  return `/painel/auditoria?${query.toString()}`;
}

export default async function PanelAuditLogPage({
  searchParams,
}: {
  readonly searchParams: Promise<{
    entityType?: string;
    action?: string;
    fromDate?: string;
    toDate?: string;
    page?: string;
  }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }
  if (!can(actor, "read", { type: "audit_log" })) {
    redirect("/painel/proibido");
  }

  const params = await searchParams;
  const [pageData, users] = await Promise.all([
    listAuditLogs(actor, {
      ...(params.entityType ? { entityType: params.entityType } : {}),
      ...(params.action ? { action: params.action } : {}),
      ...(params.fromDate ? { fromDate: params.fromDate } : {}),
      ...(params.toDate ? { toDate: params.toDate } : {}),
      page: params.page ?? "1",
      pageSize: "20",
    }),
    listUsers(actor),
  ]);

  const usersById = new Map(users.map((u) => [u.id, u] as const));

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Log de auditoria</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Registro de alterações de conteúdo e acessos negados (sem endereço
          IP).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Filtrar registros</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            method="get"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="filter-entity">Tipo de registro</Label>
              <Input
                id="filter-entity"
                name="entityType"
                defaultValue={params.entityType ?? ""}
                placeholder="Ex.: user, post, auth"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-action">Ação</Label>
              <FormSelect
                id="filter-action"
                name="action"
                defaultValue={params.action ?? ""}
                options={[
                  { value: "", label: "Todas" },
                  ...AUDIT_ACTIONS.map((action) => ({
                    value: action,
                    label: action,
                  })),
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-from">De</Label>
              <DatePicker
                id="filter-from"
                name="fromDate"
                defaultValue={params.fromDate ?? ""}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-to">Até</Label>
              <DatePicker
                id="filter-to"
                name="toDate"
                defaultValue={params.toDate ?? ""}
              />
            </div>

            <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-4">
              <Button type="submit">Aplicar filtros</Button>
              <Link
                href="/painel/auditoria"
                className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 py-2 text-base font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              >
                Limpar
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <p className="text-sm text-[var(--color-tinta-suave)]">
          Mostrando {pageData.items.length} de {pageData.total} registros ·
          Página {pageData.page} de {pageData.totalPages}
        </p>

        {pageData.items.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-[var(--color-tinta-suave)]">
              Nenhum registro de auditoria encontrado para os filtros
              informados.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {pageData.items.map((entry) => {
              const actorUser = entry.actorId
                ? usersById.get(entry.actorId)
                : undefined;

              return (
                <Card key={entry.id}>
                  <CardContent className="flex flex-wrap items-start justify-between gap-3 py-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{entry.action}</Badge>
                        <Badge variant="outline">{entry.entityType}</Badge>
                        <span className="text-xs text-[var(--color-tinta-suave)]">
                          ID: {entry.entityId}
                        </span>
                      </div>
                      <p className="text-base text-[var(--color-tinta)]">
                        {entry.summary}
                      </p>
                      <div className="flex items-center gap-2 pt-0.5 text-xs text-[var(--color-tinta-suave)]">
                        {actorUser ? (
                          <>
                            <UserAvatar
                              name={actorUser.name}
                              avatarUrl={actorUser.avatarUrl}
                              size="sm"
                            />
                            <span>
                              Executado por{" "}
                              <strong className="text-[var(--color-tinta)]">
                                {actorUser.name}
                              </strong>{" "}
                              ({actorUser.email})
                            </span>
                          </>
                        ) : (
                          <span>
                            Executado por{" "}
                            <strong className="text-[var(--color-tinta)]">
                              Sistema / Acesso externo
                            </strong>
                          </span>
                        )}
                      </div>
                    </div>

                    <time
                      dateTime={entry.createdAt.toISOString()}
                      className="text-sm text-[var(--color-tinta-suave)]"
                    >
                      {formatAuditDate(entry.createdAt)}
                    </time>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          {pageData.page > 1 ? (
            <Link
              href={buildPageHref(params, pageData.page - 1)}
              className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 py-2 font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
            >
              Página anterior
            </Link>
          ) : (
            <span />
          )}

          {pageData.page < pageData.totalPages ? (
            <Link
              href={buildPageHref(params, pageData.page + 1)}
              className="inline-flex min-h-11 items-center rounded-[var(--radius-field)] border border-[var(--color-borda)] px-4 py-2 font-semibold text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
            >
              Próxima página
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    </section>
  );
}
