import { redirect } from "next/navigation";
import {
  CalendarPlusIcon,
  CheckCircleIcon,
  ClockIcon,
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
import { SCHEDULE_ENTRY_TYPES, type ScheduleEntryType } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { formatTimePtBr, toParishCivilDate } from "@/domain/time/civil-date";
import { getSessionUser } from "@/server/auth/session";
import { getPanelScheduleBundle } from "@/server/services/schedule-service";
import { ExceptionFormWithPreview } from "@/ui/schedule/exception-form-with-preview";
import {
  createScheduleEntryAction,
  createScheduleExceptionAction,
  toggleScheduleEntryAction,
  toggleScheduleExceptionAction,
} from "./actions";

export const dynamic = "force-dynamic";

const TYPE_LABELS: Record<ScheduleEntryType, string> = {
  mass: "Missa",
  confession: "Confissão",
  office: "Secretaria",
  visit: "Visitação",
  adoration: "Adoração",
};

const WEEKDAY_LABELS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;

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

  const communityNames = new Map(
    bundle.communities.map((c) => [c.id, c.name] as const),
  );
  const todayCivil = toParishCivilDate(new Date());

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Horários e exceções</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Cadastre os horários regulares por dia da semana e crie exceções por
          período (como Novena, Semana Santa ou feriados) com prévia dia a dia.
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
            <ClockIcon aria-hidden="true" weight="bold" className="size-5" />
            Novo horário regular
          </CardTitle>
          <CardDescription>
            Adicione uma faixa recorrente para missa, confissão, secretaria,
            visitação ou adoração.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action={createScheduleEntryAction}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5">
              <Label htmlFor="entry-type">Tipo</Label>
              <select
                id="entry-type"
                name="type"
                defaultValue="mass"
                className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
              >
                {SCHEDULE_ENTRY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-weekday">Dia da semana</Label>
              <select
                id="entry-weekday"
                name="weekday"
                defaultValue="0"
                className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
              >
                {WEEKDAY_LABELS.map((label, index) => (
                  <option key={label} value={String(index)}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="entry-community">Comunidade</Label>
              <select
                id="entry-community"
                name="communityId"
                required
                className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
              >
                {bundle.communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-start">Horário inicial (HH:mm)</Label>
              <Input
                id="entry-start"
                name="slotStart"
                required
                placeholder="19:30"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-end">Horário final (opcional)</Label>
              <Input
                id="entry-end"
                name="slotEnd"
                placeholder="11:00"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-label">Rótulo da faixa (opcional)</Label>
              <Input
                id="entry-label"
                name="slotLabel"
                placeholder="Ex.: Missa do Santíssimo"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-note">Observação (opcional)</Label>
              <Input
                id="entry-note"
                name="note"
                placeholder="Ex.: Adoração após a comunhão"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="flex flex-wrap gap-6 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  name="broadcastPlanned"
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                Transmissão ao vivo prevista
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  name="adorationAfterCommunion"
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                Adoração ao Santíssimo após a comunhão
              </label>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit">Salvar horário</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <CalendarPlusIcon
              aria-hidden="true"
              weight="bold"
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
          Horários regulares cadastrados ({bundle.entries.length})
        </h2>
        <div className="space-y-3">
          {bundle.entries.map((entry) => (
            <Card key={entry.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{TYPE_LABELS[entry.type]}</Badge>
                    <span className="font-semibold text-[var(--color-azul-profundo)]">
                      {WEEKDAY_LABELS[entry.weekday]}
                    </span>
                    <span className="text-sm text-[var(--color-tinta-suave)]">
                      · {communityNames.get(entry.communityId) ?? "Comunidade"}
                    </span>
                    {!entry.active && (
                      <Badge variant="destructive">Arquivado</Badge>
                    )}
                  </div>
                  <p className="text-base">
                    {entry.slots
                      .map((s) =>
                        s.end
                          ? `${formatTimePtBr(s.start)} às ${formatTimePtBr(s.end)}`
                          : formatTimePtBr(s.start),
                      )
                      .join(", ")}
                  </p>
                </div>

                <form action={toggleScheduleEntryAction}>
                  <input type="hidden" name="id" value={entry.id} />
                  <input
                    type="hidden"
                    name="active"
                    value={String(!entry.active)}
                  />
                  <Button type="submit" variant="outline" size="sm">
                    {entry.active ? "Arquivar" : "Reativar"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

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
