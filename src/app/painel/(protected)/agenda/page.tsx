import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarBlankIcon,
  CheckCircleIcon,
  CopySimpleIcon,
  PlusCircleIcon,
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
import {
  createEventOccurrenceAction,
  createEventSeriesAction,
  createNextYearOccurrenceAction,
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

export default async function PanelAgendaPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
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

  const [bundle, params] = await Promise.all([
    getPanelAgendaBundle(actor),
    searchParams,
  ]);
  const today = toParishCivilDate(new Date());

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

      {params.ok && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
        >
          <CheckCircleIcon
            aria-hidden="true"
            weight="bold"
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
            weight="bold"
            className="size-5"
          />
          <span>{params.erro}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <PlusCircleIcon
              aria-hidden="true"
              weight="bold"
              className="size-5"
            />
            Nova série de evento
          </CardTitle>
          <CardDescription>
            Ex.: Novena e Festa da Padroeira, Cerco de Jericó, Segue-me.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action={createEventSeriesAction}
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
              <select
                id="series-category"
                name="category"
                defaultValue="parish"
                className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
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
          </form>
        </CardContent>
      </Card>

      {bundle.series.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <CalendarBlankIcon
                aria-hidden="true"
                weight="bold"
                className="size-5"
              />
              Cadastrar edição anual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              action={createEventOccurrenceAction}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="occ-series">Série</Label>
                <select
                  id="occ-series"
                  name="seriesId"
                  required
                  className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
                >
                  {bundle.series.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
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
                <select
                  id="occ-status"
                  name="status"
                  defaultValue="confirmed"
                  className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
                >
                  {EVENT_OCCURRENCE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="occ-start">Data inicial</Label>
                <Input
                  id="occ-start"
                  name="startDate"
                  type="date"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="occ-end">Data final (opcional)</Label>
                <Input
                  id="occ-end"
                  name="endDate"
                  type="date"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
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
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Séries e edições ({bundle.series.length})
        </h2>

        <div className="space-y-4">
          {bundle.series.map((series) => {
            const editions = bundle.occurrences.filter(
              (o) => o.seriesId === series.id,
            );
            const years = new Set(editions.map((e) => e.year));

            return (
              <Card key={series.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-xl">{series.name}</CardTitle>
                    <Badge variant="secondary">
                      {CATEGORY_LABELS[series.category]}
                    </Badge>
                    {series.typicalMonth && (
                      <Badge variant="outline">
                        Costuma ocorrer em {series.typicalMonth}
                      </Badge>
                    )}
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
                                href={`/agenda/${series.slug}/${ed.year}`}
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

                          {canCloneNext && (
                            <form action={createNextYearOccurrenceAction}>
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
                              <Button type="submit" variant="outline" size="sm">
                                <CopySimpleIcon
                                  aria-hidden="true"
                                  weight="bold"
                                />
                                Criar edição de {nextYear}
                              </Button>
                            </form>
                          )}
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
