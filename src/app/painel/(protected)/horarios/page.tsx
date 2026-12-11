import { redirect } from "next/navigation";
import { CalendarPlusIcon } from "@phosphor-icons/react/dist/ssr";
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
import { ToastActionForm } from "@/ui/forms/toast-action-form";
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

export default async function PanelSchedulesPage() {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }
  if (!can(actor, "read", { type: "schedule" })) {
    redirect("/painel/proibido");
  }

  const bundle = await getPanelScheduleBundle(actor);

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

                <ToastActionForm action={toggleScheduleExceptionAction}>
                  <input type="hidden" name="id" value={ex.id} />
                  <input
                    type="hidden"
                    name="active"
                    value={String(!ex.active)}
                  />
                  <Button type="submit" variant="outline" size="sm">
                    {ex.active ? "Arquivar" : "Reativar"}
                  </Button>
                </ToastActionForm>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
