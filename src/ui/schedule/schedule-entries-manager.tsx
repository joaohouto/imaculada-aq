"use client";

import * as React from "react";
import { PencilSimpleIcon, TrashIcon, XIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SCHEDULE_ENTRY_TYPES, type ScheduleEntryType } from "@/domain/enums";
import { formatTimePtBr, timeOfDayToMinutes } from "@/domain/time/civil-date";
import type { CommunityDto } from "@/server/schemas/community.schema";
import type { ScheduleEntryDto } from "@/server/schemas/schedule.schema";
import { CreateDialog } from "@/ui/forms/create-dialog";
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
  readonly deleteAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
}

function EditScheduleRow({
  entry,
  communities,
  updateAction,
  deleteAction,
}: {
  readonly entry: ScheduleEntryDto;
  readonly communities: readonly CommunityDto[];
  readonly updateAction: ScheduleEntriesManagerProps["updateAction"];
  readonly deleteAction: ScheduleEntriesManagerProps["deleteAction"];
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
    <div className="space-y-4 py-4 first:pt-4 last:pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{TYPE_LABELS[entry.type]}</Badge>
            <span className="font-semibold text-[var(--color-azul-profundo)]">
              {WEEKDAY_LABELS[entry.weekday]}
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
                <XIcon aria-hidden="true" weight="light" className="size-4" />
                Cancelar
              </>
            ) : (
              <>
                <PencilSimpleIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-4"
                />
                Editar
              </>
            )}
          </Button>

          <ToastActionForm action={deleteAction}>
            <input type="hidden" name="id" value={entry.id} />
            <Button type="submit" size="sm" variant="destructive">
              <TrashIcon aria-hidden="true" weight="light" className="size-4" />
              Excluir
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
    </div>
  );
}

export function ScheduleEntriesManager({
  entries,
  communities,
  defaultCommunityId,
  createAction,
  updateAction,
  deleteAction,
}: ScheduleEntriesManagerProps) {
  const [createOpen, setCreateOpen] = React.useState(false);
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
        setCreateOpen(false);
      }
      return res;
    },
    INITIAL_FORM_STATE,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">
          Horários regulares cadastrados ({entries.length})
        </h2>
        <CreateDialog
          triggerLabel="Novo horário regular"
          title="Adicionar horário regular"
          description="Usado nos dias sem exceção especial cadastrada."
          open={createOpen}
          onOpenChange={setCreateOpen}
        >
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
        </CreateDialog>
      </div>

      <div className="space-y-5">
        {(() => {
          const sortedCommunities = [...communities].sort((a, b) => {
            const aIsMatriz = a.slug === "matriz" || /matriz/i.test(a.name);
            const bIsMatriz = b.slug === "matriz" || /matriz/i.test(b.name);
            if (aIsMatriz !== bIsMatriz) return aIsMatriz ? -1 : 1;
            return a.name.localeCompare(b.name, "pt-BR");
          });

          const typeOrder = new Map(
            SCHEDULE_ENTRY_TYPES.map((t, i) => [t, i] as const),
          );

          const sortEntries = (list: readonly ScheduleEntryDto[]) =>
            [...list].sort((a, b) => {
              const typeDiff =
                (typeOrder.get(a.type) ?? 99) - (typeOrder.get(b.type) ?? 99);
              if (typeDiff !== 0) return typeDiff;
              if (a.weekday !== b.weekday) return a.weekday - b.weekday;
              const aMin = a.slots[0]
                ? timeOfDayToMinutes(a.slots[0].start)
                : Number.MAX_SAFE_INTEGER;
              const bMin = b.slots[0]
                ? timeOfDayToMinutes(b.slots[0].start)
                : Number.MAX_SAFE_INTEGER;
              return aMin - bMin;
            });

          const byCommunity = new Map<string, ScheduleEntryDto[]>();
          for (const entry of entries) {
            const list = byCommunity.get(entry.communityId) ?? [];
            list.push(entry);
            byCommunity.set(entry.communityId, list);
          }

          const groups = sortedCommunities
            .map((c) => ({
              id: c.id,
              name: c.name,
              entries: sortEntries(byCommunity.get(c.id) ?? []),
            }))
            .filter((g) => g.entries.length > 0);

          const knownIds = new Set(communities.map((c) => c.id));
          const orphanEntries = entries.filter(
            (e) => !knownIds.has(e.communityId),
          );
          if (orphanEntries.length > 0) {
            groups.unshift({
              id: "matriz-fallback",
              name: "Igreja Matriz",
              entries: sortEntries(orphanEntries),
            });
          }

          if (groups.length === 0) {
            return (
              <Card>
                <CardContent className="py-6 text-sm text-[var(--color-tinta-suave)]">
                  Nenhum horário regular cadastrado ainda.
                </CardContent>
              </Card>
            );
          }

          return groups.map((group) => (
            <Card key={group.id}>
              <CardHeader className="border-b border-[var(--color-borda)] bg-[var(--color-pedra)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="font-[family-name:var(--font-title)] text-lg text-[var(--color-azul-profundo)]">
                    {group.name}
                  </CardTitle>
                  <Badge variant="outline">
                    {group.entries.length}{" "}
                    {group.entries.length === 1 ? "horário" : "horários"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="divide-y divide-[var(--color-borda)] py-0">
                {group.entries.map((entry) => (
                  <EditScheduleRow
                    key={entry.id}
                    entry={entry}
                    communities={communities}
                    updateAction={updateAction}
                    deleteAction={deleteAction}
                  />
                ))}
              </CardContent>
            </Card>
          ));
        })()}
      </div>
    </div>
  );
}
