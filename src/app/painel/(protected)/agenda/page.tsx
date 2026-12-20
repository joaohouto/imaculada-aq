import Link from "next/link";
import { redirect } from "next/navigation";
import { CopySimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  EVENT_CATEGORIES,
  EVENT_OCCURRENCE_STATUSES,
  type EventCategory,
  type EventOccurrenceStatus,
} from "@/domain/enums";
import { deriveOccurrenceDisplayStatus } from "@/domain/events/event-state";
import { can } from "@/domain/permissions/can";
import { toParishCivilDate } from "@/domain/time/civil-date";
import { getSessionUser } from "@/server/auth/session";
import { getPanelAgendaBundle } from "@/server/services/event-service";
import { ConfirmDeleteDialog } from "@/ui/forms/confirm-delete-dialog";
import { CreateDialog } from "@/ui/forms/create-dialog";
import { DatePicker } from "@/ui/forms/date-picker";
import { FormSelect } from "@/ui/forms/form-select";
import { ToastActionForm } from "@/ui/forms/toast-action-form";
import {
  createEventOccurrenceAction,
  createEventSeriesAction,
  createNextYearOccurrenceAction,
  deleteEventOccurrenceAction,
  deleteEventSeriesAction,
  setEventOccurrenceStatusAction,
  setEventSeriesActiveAction,
} from "./actions";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<EventCategory, string> = {
  parish: "Paroquial",
  pastoral: "Pastoral",
  diocesan: "Diocesano",
};

const STATUS_LABELS: Record<EventOccurrenceStatus, string> = {
  to_confirm: "Data a confirmar",
  confirmed: "Confirmado",
  cancelled: "Cancelado",
};

export default async function PanelAgendaPage() {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }

  const canAccessAgenda =
    can(actor, "read", { type: "event" }) ||
    (actor.role === "coordinator" && actor.pastoralIds.length > 0);
  if (!canAccessAgenda) {
    redirect("/painel/proibido");
  }

  const bundle = await getPanelAgendaBundle(actor);
  const today = toParishCivilDate(new Date());
  const isAdmin = can(actor, "delete", { type: "event" });

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Agenda paroquial</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre séries de eventos anuais e suas edições por ano. Use
          &ldquo;Criar edição do próximo ano&rdquo; para preparar a programação
          seguinte sem duplicar trabalho.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">
          Séries e edições ({bundle.series.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          <CreateDialog
            triggerLabel="Nova série"
            title="Nova série de evento"
            description="Ex.: Novena e Festa da Padroeira, Cerco de Jericó, Segue-me."
          >
            <ToastActionForm
              action={createEventSeriesAction}
              resetOnSuccess
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="series-name">Nome da série</Label>
                <Input
                  id="series-name"
                  name="name"
                  required
                  placeholder="Ex.: Novena e Festa da Padroeira"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="series-category">Categoria</Label>
                <FormSelect
                  id="series-category"
                  name="category"
                  defaultValue="parish"
                  options={EVENT_CATEGORIES.map((cat) => ({
                    value: cat,
                    label: CATEGORY_LABELS[cat],
                  }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="series-month">Mês típico (opcional)</Label>
                <Input
                  id="series-month"
                  name="typicalMonth"
                  placeholder="Ex.: novembro"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="series-description">Descrição</Label>
                <Input
                  id="series-description"
                  name="description"
                  placeholder="Breve descrição do evento"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    name="recurring"
                    defaultChecked
                    className="size-5 accent-[var(--color-azul-mariano)]"
                  />
                  Acontece todo ano (recorrente)
                </label>
              </div>

              <div className="sm:col-span-2">
                <Button type="submit">Criar série</Button>
              </div>
            </ToastActionForm>
          </CreateDialog>

          {bundle.series.length > 0 && (
            <CreateDialog
              triggerLabel="Nova edição anual"
              title="Cadastrar edição anual"
              variant="outline"
            >
              <ToastActionForm
                action={createEventOccurrenceAction}
                resetOnSuccess
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="occ-series">Série</Label>
                  <FormSelect
                    id="occ-series"
                    name="seriesId"
                    required
                    defaultValue={bundle.series[0]?.id ?? ""}
                    options={bundle.series.map((s) => ({
                      value: s.id,
                      label: s.name,
                    }))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="occ-year">Ano</Label>
                  <Input
                    id="occ-year"
                    name="year"
                    type="number"
                    required
                    defaultValue={2027}
                    className="min-h-11 bg-[var(--color-branco)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="occ-status">Status</Label>
                  <FormSelect
                    id="occ-status"
                    name="status"
                    defaultValue="confirmed"
                    options={EVENT_OCCURRENCE_STATUSES.map((st) => ({
                      value: st,
                      label: STATUS_LABELS[st],
                    }))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="occ-start">Data inicial</Label>
                  <DatePicker id="occ-start" name="startDate" />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="occ-end">Data final (opcional)</Label>
                  <DatePicker id="occ-end" name="endDate" />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="occ-location">Local</Label>
                  <Input
                    id="occ-location"
                    name="location"
                    placeholder="Ex.: Igreja Matriz"
                    className="min-h-11 bg-[var(--color-branco)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <Button type="submit">Salvar edição</Button>
                </div>
              </ToastActionForm>
            </CreateDialog>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-4">
          {bundle.series.map((series) => {
            const editions = bundle.occurrences.filter(
              (o) => o.seriesId === series.id,
            );
            const years = new Set(editions.map((e) => e.year));

            return (
              <Card key={series.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-xl">{series.name}</CardTitle>
                      <Badge variant="secondary">
                        {CATEGORY_LABELS[series.category]}
                      </Badge>
                      {!series.active && (
                        <Badge variant="destructive">Arquivada</Badge>
                      )}
                      {series.typicalMonth && (
                        <Badge variant="outline">
                          Costuma ocorrer em {series.typicalMonth}
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <ToastActionForm action={setEventSeriesActiveAction}>
                        <input
                          type="hidden"
                          name="seriesId"
                          value={series.id}
                        />
                        <input
                          type="hidden"
                          name="active"
                          value={series.active ? "false" : "true"}
                        />
                        <Button type="submit" variant="outline" size="sm">
                          {series.active ? "Arquivar série" : "Restaurar série"}
                        </Button>
                      </ToastActionForm>
                      {isAdmin && (
                        <ConfirmDeleteDialog
                          action={deleteEventSeriesAction}
                          hiddenFields={{ seriesId: series.id }}
                          entityLabel="série de evento"
                          itemLabel={series.name}
                        />
                      )}
                    </div>
                  </div>
                  {series.description && (
                    <CardDescription>{series.description}</CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-3">
                  {editions.length === 0 ? (
                    <p className="text-sm text-[var(--color-tinta-suave)]">
                      Nenhuma edição cadastrada ainda (aparece na agenda pública
                      como &ldquo;data a confirmar&rdquo;).
                    </p>
                  ) : (
                    editions.map((ed) => {
                      const derived = deriveOccurrenceDisplayStatus(ed, today);
                      const nextYear = ed.year + 1;
                      const canCloneNext = !years.has(nextYear);

                      return (
                        <div
                          key={ed.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-marfim)] p-3"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/calendario/${series.slug}/${ed.year}`}
                                className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4"
                              >
                                Edição {ed.year}
                              </Link>
                              <Badge variant="secondary">
                                {derived === "completed"
                                  ? "Realizado"
                                  : STATUS_LABELS[ed.status]}
                              </Badge>
                            </div>
                            <p className="text-sm text-[var(--color-tinta-suave)]">
                              {ed.startDate
                                ? ed.endDate
                                  ? `${ed.startDate} a ${ed.endDate}`
                                  : ed.startDate
                                : "Data a confirmar"}
                              {ed.location ? ` · ${ed.location}` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {canCloneNext && (
                              <ToastActionForm
                                action={createNextYearOccurrenceAction}
                              >
                                <input
                                  type="hidden"
                                  name="seriesId"
                                  value={series.id}
                                />
                                <input
                                  type="hidden"
                                  name="fromYear"
                                  value={String(ed.year)}
                                />
                                <Button
                                  type="submit"
                                  variant="outline"
                                  size="sm"
                                >
                                  <CopySimpleIcon
                                    aria-hidden="true"
                                    weight="regular"
                                  />
                                  Criar edição de {nextYear}
                                </Button>
                              </ToastActionForm>
                            )}

                            <ToastActionForm
                              action={setEventOccurrenceStatusAction}
                            >
                              <input
                                type="hidden"
                                name="occurrenceId"
                                value={ed.id}
                              />
                              <input
                                type="hidden"
                                name="status"
                                value={
                                  ed.status === "cancelled"
                                    ? ed.startDate
                                      ? "confirmed"
                                      : "to_confirm"
                                    : "cancelled"
                                }
                              />
                              <Button type="submit" variant="outline" size="sm">
                                {ed.status === "cancelled"
                                  ? "Restaurar"
                                  : "Cancelar edição"}
                              </Button>
                            </ToastActionForm>

                            {isAdmin && (
                              <ConfirmDeleteDialog
                                action={deleteEventOccurrenceAction}
                                hiddenFields={{ occurrenceId: ed.id }}
                                entityLabel="edição de evento"
                                itemLabel={`${series.name} (${ed.year})`}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
