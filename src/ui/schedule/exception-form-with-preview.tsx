"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  SCHEDULE_ENTRY_TYPES,
  SCHEDULE_EXCEPTION_MODES,
  type ScheduleEntryType,
  type ScheduleExceptionMode,
} from "@/domain/enums";
import {
  resolveSchedule,
  type ScheduleEntryDomain,
  type ScheduleExceptionDomain,
} from "@/domain/schedule/resolve-schedule";
import {
  formatCivilDateLongPtBr,
  formatTimePtBr,
  isValidCivilDate,
  isValidTimeOfDay,
  listCivilDatesInRange,
} from "@/domain/time/civil-date";

const TYPE_LABELS: Record<ScheduleEntryType, string> = {
  mass: "Missa",
  confession: "Confissão",
  office: "Secretaria",
  visit: "Visitação",
  adoration: "Adoração",
};

const MODE_LABELS: Record<ScheduleExceptionMode, string> = {
  replace: "Substituir horários regulares",
  add: "Acrescentar horário especial",
  cancel: "Cancelar horários regulares",
};

export interface ExceptionPreviewFormProps {
  readonly communities: readonly {
    readonly id: string;
    readonly name: string;
  }[];
  readonly entries: readonly ScheduleEntryDomain[];
  readonly existingExceptions: readonly ScheduleExceptionDomain[];
  readonly defaultStartDate: string;
  readonly action: (formData: FormData) => Promise<void>;
}

export function ExceptionFormWithPreview({
  communities,
  entries,
  existingExceptions,
  defaultStartDate,
  action,
}: ExceptionPreviewFormProps) {
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultStartDate);
  const [mode, setMode] = useState<ScheduleExceptionMode>("replace");
  const [scopeType, setScopeType] = useState<ScheduleEntryType>("mass");
  const [scopeCommunityId, setScopeCommunityId] = useState(
    communities[0]?.id ?? "",
  );
  const [itemStart, setItemStart] = useState("19:00");
  const [itemEnd, setItemEnd] = useState("");
  const [itemLabel, setItemLabel] = useState("");
  const [itemBroadcast, setItemBroadcast] = useState(false);

  const previewDays = useMemo(() => {
    if (
      !isValidCivilDate(startDate) ||
      !isValidCivilDate(endDate) ||
      endDate < startDate
    ) {
      return [];
    }

    const dates = listCivilDatesInRange(startDate, endDate, 14);
    const draftValid =
      mode === "cancel" ||
      (isValidTimeOfDay(itemStart) && (!itemEnd || isValidTimeOfDay(itemEnd)));

    const draftException: ScheduleExceptionDomain | null = draftValid
      ? {
          id: "preview-draft",
          title: title.trim() || "Nova exceção",
          startDate,
          endDate,
          mode,
          scope: {
            types: [scopeType],
            ...(scopeCommunityId ? { communityId: scopeCommunityId } : {}),
          },
          items:
            mode === "cancel"
              ? []
              : [
                  {
                    type: scopeType,
                    ...(scopeCommunityId
                      ? { communityId: scopeCommunityId }
                      : {}),
                    weekdays: [],
                    slots: [
                      {
                        id: "preview-slot",
                        start: itemStart,
                        ...(itemEnd ? { end: itemEnd } : {}),
                        ...(itemLabel.trim()
                          ? { label: itemLabel.trim() }
                          : {}),
                        broadcastPlanned: itemBroadcast,
                      },
                    ],
                    tags: [],
                  },
                ],
          active: true,
          createdAt: new Date("2099-01-01T00:00:00.000Z"),
        }
      : null;

    const allExceptions = draftException
      ? [...existingExceptions, draftException]
      : [...existingExceptions];

    return dates.map((date) => ({
      date,
      label: formatCivilDateLongPtBr(date),
      items: resolveSchedule(date, entries, allExceptions),
    }));
  }, [
    title,
    startDate,
    endDate,
    mode,
    scopeType,
    scopeCommunityId,
    itemStart,
    itemEnd,
    itemLabel,
    itemBroadcast,
    entries,
    existingExceptions,
  ]);

  return (
    <div className="space-y-6">
      <form action={action} className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="ex-title">Título do horário especial</Label>
          <Input
            id="ex-title"
            name="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex.: Novena e Festa da Padroeira"
            className="min-h-11 bg-[var(--color-branco)]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ex-start">Data inicial</Label>
          <Input
            id="ex-start"
            name="startDate"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="min-h-11 bg-[var(--color-branco)]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ex-end">Data final</Label>
          <Input
            id="ex-end"
            name="endDate"
            type="date"
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="min-h-11 bg-[var(--color-branco)]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ex-mode">Tipo de alteração</Label>
          <select
            id="ex-mode"
            name="mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as ScheduleExceptionMode)}
            className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
          >
            {SCHEDULE_EXCEPTION_MODES.map((m) => (
              <option key={m} value={m}>
                {MODE_LABELS[m]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ex-type">Categoria afetada</Label>
          <select
            id="ex-type"
            name="scopeType"
            value={scopeType}
            onChange={(e) => setScopeType(e.target.value as ScheduleEntryType)}
            className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
          >
            {SCHEDULE_ENTRY_TYPES.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="ex-community">Comunidade</Label>
          <select
            id="ex-community"
            name="scopeCommunityId"
            value={scopeCommunityId}
            onChange={(e) => setScopeCommunityId(e.target.value)}
            className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)]"
          >
            <option value="">Todas as comunidades</option>
            {communities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {mode !== "cancel" && (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="ex-slot-start">Horário inicial (HH:mm)</Label>
              <Input
                id="ex-slot-start"
                name="itemStart"
                required
                value={itemStart}
                onChange={(e) => setItemStart(e.target.value)}
                placeholder="19:00"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ex-slot-end">Horário final (opcional)</Label>
              <Input
                id="ex-slot-end"
                name="itemEnd"
                value={itemEnd}
                onChange={(e) => setItemEnd(e.target.value)}
                placeholder="20:30"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ex-slot-label">
                Descrição da faixa (opcional)
              </Label>
              <Input
                id="ex-slot-label"
                name="itemLabel"
                value={itemLabel}
                onChange={(e) => setItemLabel(e.target.value)}
                placeholder="Ex.: Missa da Novena"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                id="ex-slot-broadcast"
                name="itemBroadcast"
                type="checkbox"
                checked={itemBroadcast}
                onChange={(e) => setItemBroadcast(e.target.checked)}
                className="size-5 accent-[var(--color-azul-mariano)]"
              />
              <Label htmlFor="ex-slot-broadcast">
                Transmissão ao vivo prevista
              </Label>
            </div>
          </>
        )}

        <div className="sm:col-span-2">
          <Button type="submit">Publicar exceção</Button>
        </div>
      </form>

      {/* Prévia dia a dia usando a mesma função resolveSchedule do site público */}
      <div
        aria-live="polite"
        className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4"
      >
        <h3 className="font-[family-name:var(--font-title)] text-lg font-semibold text-[var(--color-azul-profundo)]">
          Prévia dia a dia no site público
        </h3>
        {previewDays.length === 0 ? (
          <p className="text-sm text-[var(--color-tinta-suave)]">
            Informe uma data inicial e final válidas para visualizar como os
            horários aparecerão no site.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {previewDays.map((day) => (
              <li
                key={day.date}
                className="rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-3"
              >
                <p className="font-semibold capitalize text-[var(--color-azul-profundo)]">
                  {day.label} ({day.date})
                </p>
                {day.items.length === 0 ? (
                  <p className="text-sm text-[var(--color-tinta-suave)]">
                    Sem horários registrados neste dia.
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {day.items.map((item, idx) => (
                      <li
                        key={`${day.date}-${item.type}-${idx}`}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <span className="font-semibold">
                          {TYPE_LABELS[item.type]}:
                        </span>
                        <span>
                          {item.slots
                            .map((s) =>
                              s.end
                                ? `${formatTimePtBr(s.start)} às ${formatTimePtBr(s.end)}`
                                : formatTimePtBr(s.start),
                            )
                            .join(", ")}
                        </span>
                        {item.isException && (
                          <Badge variant="secondary">
                            Horário especial · {item.exceptionTitle}
                          </Badge>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
