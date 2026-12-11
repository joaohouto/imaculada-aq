"use client";

import * as React from "react";
import { ClockIcon, PencilSimpleIcon, XIcon } from "@phosphor-icons/react";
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
import { formatTimePtBr } from "@/domain/time/civil-date";
import type { CommunityDto } from "@/server/schemas/community.schema";
import type { ScheduleEntryDto } from "@/server/schemas/schedule.schema";
import {
  FormFeedback,
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";
import { FormSelect } from "@/ui/forms/form-select";
import { ToastActionForm } from "@/ui/forms/toast-action-form";

const TYPE_LABELS: Record<ScheduleEntryType, string> = {
  mass: "Missa",
  confession: "Confissão",
  office: "Secretaria",
  visit: "Visitação",
  adoration: "Adoração",
};

const WEEKDAY_LABELS: readonly string[] = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

interface ScheduleEntriesManagerProps {
  readonly entries: readonly ScheduleEntryDto[];
  readonly communities: readonly CommunityDto[];
  readonly defaultCommunityId: string;
  readonly createAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly updateAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly toggleActiveAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
}

function EditScheduleRow({
  entry,
  communities,
  communityName,
  updateAction,
  toggleActiveAction,
}: {
  readonly entry: ScheduleEntryDto;
  readonly communities: readonly CommunityDto[];
  readonly communityName: string;
  readonly updateAction: ScheduleEntriesManagerProps["updateAction"];
  readonly toggleActiveAction: ScheduleEntriesManagerProps["toggleActiveAction"];
}) {
  const [editing, setEditing] = React.useState(false);
  const [state, formAction, pending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await updateAction(prev, formData);
      if (res.ok) setEditing(false);
      return res;
    },
    INITIAL_FORM_STATE,
  );
  const firstSlot = entry.slots[0];

  return (
    <Card>
      <CardContent className="space-y-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{TYPE_LABELS[entry.type]}</Badge>
              <span className="font-semibold text-[var(--color-azul-profundo)]">
                {WEEKDAY_LABELS[entry.weekday]}
              </span>
              <span className="text-sm text-[var(--color-tinta-suave)]">
                · {communityName}
              </span>
              {!entry.active && <Badge variant="destructive">Arquivado</Badge>}
            </div>
            <p className="text-sm text-[var(--color-tinta)]">
              {entry.slots
                .map(
                  (s) =>
                    `${s.end ? `${formatTimePtBr(s.start)} às ${formatTimePtBr(s.end)}` : formatTimePtBr(s.start)}${s.label ? ` (${s.label})` : ""}${s.broadcastPlanned ? " · Transmissão" : ""}`,
                )
                .join(" · ")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? (
                <>
                  <XIcon aria-hidden="true" weight="fill" className="size-4" />
                  Cancelar
                </>
              ) : (
                <>
                  <PencilSimpleIcon
                    aria-hidden="true"
                    weight="fill"
                    className="size-4"
                  />
                  Editar
                </>
              )}
            </Button>

            <ToastActionForm action={toggleActiveAction}>
              <input type="hidden" name="id" value={entry.id} />
              <input
                type="hidden"
                name="active"
                value={entry.active ? "false" : "true"}
              />
              <Button
                type="submit"
                size="sm"
                variant={entry.active ? "destructive" : "outline"}
              >
                {entry.active ? "Arquivar" : "Reativar"}
              </Button>
            </ToastActionForm>
          </div>
        </div>

        {!editing && state.ok && <FormFeedback state={state} />}

        {editing && (
          <form
            action={formAction}
            className="grid gap-4 border-t border-[var(--color-borda)] pt-4 sm:grid-cols-2"
          >
            <input type="hidden" name="id" value={entry.id} />
            <input
              type="hidden"
              name="active"
              value={entry.active ? "true" : "false"}
            />

            <div className="sm:col-span-2">
              <FormFeedback state={state} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-entry-type-${entry.id}`}>Tipo</Label>
              <FormSelect
                id={`edit-entry-type-${entry.id}`}
                name="type"
                defaultValue={entry.type}
                options={SCHEDULE_ENTRY_TYPES.map((t) => ({
                  value: t,
                  label: TYPE_LABELS[t],
                }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-entry-weekday-${entry.id}`}>
                Dia da semana
              </Label>
              <FormSelect
                id={`edit-entry-weekday-${entry.id}`}
                name="weekday"
                defaultValue={String(entry.weekday)}
                options={WEEKDAY_LABELS.map((label, idx) => ({
                  value: String(idx),
                  label,
                }))}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-entry-community-${entry.id}`}>
                Comunidade
              </Label>
              <FormSelect
                id={`edit-entry-community-${entry.id}`}
                name="communityId"
                defaultValue={entry.communityId}
                options={communities.map((c) => ({
                  value: c.id,
                  label: c.name,
                }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-entry-start-${entry.id}`}>
                Horário inicial (HH:mm)
              </Label>
              <Input
                id={`edit-entry-start-${entry.id}`}
                name="slotStart"
                required
                defaultValue={firstSlot?.start ?? "19:30"}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`edit-entry-end-${entry.id}`}>
                Horário final (opcional)
              </Label>
              <Input
                id={`edit-entry-end-${entry.id}`}
                name="slotEnd"
                defaultValue={firstSlot?.end ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`edit-entry-label-${entry.id}`}>
                Descrição curta (opcional)
              </Label>
              <Input
                id={`edit-entry-label-${entry.id}`}
                name="slotLabel"
                defaultValue={firstSlot?.label ?? ""}
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="flex flex-wrap gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm text-[var(--color-tinta)]">
                <input
                  type="checkbox"
                  name="broadcastPlanned"
                  defaultChecked={firstSlot?.broadcastPlanned ?? false}
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                Transmissão ao vivo prevista
              </label>

              <label className="flex items-center gap-2 text-sm text-[var(--color-tinta)]">
                <input
                  type="checkbox"
                  name="adorationAfterCommunion"
                  defaultChecked={entry.tags.includes(
                    "adoration_after_communion",
                  )}
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                Adoração após a comunhão
              </label>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={pending}>
                {pending ? "Salvando..." : "Salvar alterações"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export function ScheduleEntriesManager({
  entries,
  communities,
  defaultCommunityId,
  createAction,
  updateAction,
  toggleActiveAction,
}: ScheduleEntriesManagerProps) {
  const [type, setType] = React.useState<string>("mass");
  const [weekday, setWeekday] = React.useState<string>("0");
  const [communityId, setCommunityId] =
    React.useState<string>(defaultCommunityId);
  const [slotStart, setSlotStart] = React.useState("");
  const [slotEnd, setSlotEnd] = React.useState("");
  const [slotLabel, setSlotLabel] = React.useState("");
  const [broadcastPlanned, setBroadcastPlanned] = React.useState(false);
  const [adoration, setAdoration] = React.useState(false);
  const [createState, createFormAction, createPending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await createAction(prev, formData);
      if (res.ok) {
        setSlotStart("");
        setSlotEnd("");
        setSlotLabel("");
        setBroadcastPlanned(false);
        setAdoration(false);
      }
      return res;
    },
    INITIAL_FORM_STATE,
  );

  const communityNames = new Map(communities.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <ClockIcon aria-hidden="true" weight="fill" className="size-5" />
            Adicionar horário regular
          </CardTitle>
          <CardDescription>
            Usado nos dias sem exceção especial cadastrada.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createFormAction} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormFeedback state={createState} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-type">Tipo</Label>
              <FormSelect
                id="entry-type"
                name="type"
                value={type}
                onValueChange={setType}
                options={SCHEDULE_ENTRY_TYPES.map((t) => ({
                  value: t,
                  label: TYPE_LABELS[t],
                }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-weekday">Dia da semana</Label>
              <FormSelect
                id="entry-weekday"
                name="weekday"
                value={weekday}
                onValueChange={setWeekday}
                options={WEEKDAY_LABELS.map((label, idx) => ({
                  value: String(idx),
                  label,
                }))}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="entry-community">Comunidade</Label>
              <FormSelect
                id="entry-community"
                name="communityId"
                value={communityId}
                onValueChange={setCommunityId}
                options={communities.map((c) => ({
                  value: c.id,
                  label: c.name,
                }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-start">Horário inicial (HH:mm)</Label>
              <Input
                id="entry-start"
                name="slotStart"
                required
                value={slotStart}
                onChange={(e) => setSlotStart(e.target.value)}
                placeholder="19:30"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="entry-end">Horário final (opcional)</Label>
              <Input
                id="entry-end"
                name="slotEnd"
                value={slotEnd}
                onChange={(e) => setSlotEnd(e.target.value)}
                placeholder="11:00"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="entry-label">Descrição curta (opcional)</Label>
              <Input
                id="entry-label"
                name="slotLabel"
                value={slotLabel}
                onChange={(e) => setSlotLabel(e.target.value)}
                placeholder="Ex.: Missa do Santíssimo"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="flex flex-wrap gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm text-[var(--color-tinta)]">
                <input
                  type="checkbox"
                  name="broadcastPlanned"
                  checked={broadcastPlanned}
                  onChange={(e) => setBroadcastPlanned(e.target.checked)}
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                Transmissão ao vivo prevista
              </label>

              <label className="flex items-center gap-2 text-sm text-[var(--color-tinta)]">
                <input
                  type="checkbox"
                  name="adorationAfterCommunion"
                  checked={adoration}
                  onChange={(e) => setAdoration(e.target.checked)}
                  className="size-5 accent-[var(--color-azul-mariano)]"
                />
                Adoração após a comunhão
              </label>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={createPending}>
                {createPending ? "Salvando..." : "Salvar horário regular"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-2xl font-semibold">
          Horários regulares cadastrados ({entries.length})
        </h2>
        <div className="space-y-3">
          {entries.map((entry) => (
            <EditScheduleRow
              key={entry.id}
              entry={entry}
              communities={communities}
              communityName={communityNames.get(entry.communityId) ?? "Matriz"}
              updateAction={updateAction}
              toggleActiveAction={toggleActiveAction}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
