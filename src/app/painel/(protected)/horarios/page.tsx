import { redirect } from "next/navigation";
import {
  CalendarPlusIcon,
  CheckCircleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { can } from "@/domain/permissions/can";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { getSessionUser } from "@/server/auth/session";
import { getPanelScheduleBundle } from "@/server/services/schedule-service";
import { ExceptionFormWithPreview } from "@/ui/schedule/exception-form-with-preview";
import { ScheduleEntriesManager } from "@/ui/schedule/schedule-entries-manager";
import {
  createScheduleEntryAction,
  createScheduleExceptionAction,
  toggleScheduleEntryAction,
  toggleScheduleExceptionAction,
  updateScheduleEntryAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelSchedulesPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }
  if (!can(actor, "read", { type: "schedule" })) {
    redirect("/painel/proibido");
  }

  const [bundle, params] = await Promise.all([
    getPanelScheduleBundle(actor),
    searchParams,
  ]);

  const todayCivil = toParishCivilDate(new Date());
  const defaultCommunityId = bundle.communities[0]?.id ?? "";

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Horários e exceções</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre ou edite horários regulares por dia da semana e crie exceções
          por período (como Novena, Semana Santa ou feriados) com prévia dia a
          dia.
        </p>
      </div>

      {params.ok && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
        >
          <CheckCircleIcon
            aria-hidden="true"
            weight="fill"
            className="size-5"
          />
          <span>{params.ok}</span>
        </div>
      )}

      {params.erro && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] px-4 py-3 text-sm font-semibold text-[var(--color-alerta)]"
        >
          <WarningCircleIcon
            aria-hidden="true"
            weight="fill"
            className="size-5"
          />
          <span>{params.erro}</span>
        </div>
      )}

      <ScheduleEntriesManager
        entries={bundle.entries}
        communities={bundle.communities}
        defaultCommunityId={defaultCommunityId}
        createAction={createScheduleEntryAction}
        updateAction={updateScheduleEntryAction}
        toggleActiveAction={toggleScheduleEntryAction}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <CalendarPlusIcon
              aria-hidden="true"
              weight="fill"
              className="size-5"
            />
            Criar horário especial (exceção por período)
          </CardTitle>
          <CardDescription>
            Ao fim do período, o horário regular volta automaticamente. Confira
            a prévia dia a dia antes de publicar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ExceptionFormWithPreview
            communities={bundle.communities.map((c) => ({
              id: c.id,
              name: c.name,
            }))}
            entries={bundle.entries}
            existingExceptions={bundle.exceptions}
            defaultStartDate={todayCivil}
            action={createScheduleExceptionAction}
          />
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Exceções cadastradas ({bundle.exceptions.length})
        </h2>
        <div className="space-y-3">
          {bundle.exceptions.map((ex) => (
            <Card key={ex.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {ex.title}
                    </span>
                    <Badge variant="secondary">{ex.mode}</Badge>
                    {!ex.active && (
                      <Badge variant="destructive">Arquivada</Badge>
                    )}
                  </div>
                  <p className="text-sm text-[var(--color-tinta-suave)]">
                    Período: {ex.startDate} a {ex.endDate}
                  </p>
                </div>

                <form action={toggleScheduleExceptionAction}>
                  <input type="hidden" name="id" value={ex.id} />
                  <input
                    type="hidden"
                    name="active"
                    value={String(!ex.active)}
                  />
                  <Button type="submit" variant="outline" size="sm">
                    {ex.active ? "Arquivar" : "Reativar"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
