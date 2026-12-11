"use client";

import * as React from "react";
import { CalendarIcon, XIcon } from "@phosphor-icons/react";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface DatePickerProps {
  readonly id?: string;
  readonly name: string;
  readonly defaultValue?: string;
  readonly value?: string;
  readonly onValueChange?: (value: string) => void;
  readonly placeholder?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
}

function parseCivilDate(ymd: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
    return undefined;
  }
  const [y, m, d] = ymd.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return undefined;
  }
  return date;
}

function formatCivilDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function ymdToBr(ymd: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd;
  const [y, m, d] = ymd.split("-");
  return `${d}/${m}/${y}`;
}

function brToYmd(display: string): string | null {
  const trimmed = display.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return parseCivilDate(trimmed) ? trimmed : null;
  }
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return null;
  const candidate = `${match[3]}-${match[2]}-${match[1]}`;
  return parseCivilDate(candidate) ? candidate : null;
}

function applyBrDateMask(raw: string): string {
  // Se o usuário colou YYYY-MM-DD, converte direto para DD/MM/AAAA
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return ymdToBr(raw.trim());
  }
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function DatePicker({
  id,
  name,
  defaultValue = "",
  value: controlledValue,
  onValueChange,
  placeholder = "dd/mm/aaaa",
  required = false,
  disabled = false,
  className = "",
}: DatePickerProps) {
  const isControlled = controlledValue !== undefined;
  const [internalIso, setInternalIso] = React.useState<string>(defaultValue);
  const [displayText, setDisplayText] = React.useState<string>(
    defaultValue ? ymdToBr(defaultValue) : "",
  );
  const [open, setOpen] = React.useState(false);

  const isoValue = isControlled ? controlledValue : internalIso;
  const selectedDate = parseCivilDate(isoValue);

  // Mantém o texto sincronizado quando o valor controlado muda externamente (ex.: reset)
  const shownText =
    isControlled && controlledValue === ""
      ? ""
      : isControlled &&
          /^\d{4}-\d{2}-\d{2}$/.test(controlledValue) &&
          brToYmd(displayText) !== controlledValue
        ? ymdToBr(controlledValue)
        : displayText;

  function commitIso(nextIso: string, nextDisplay: string) {
    setDisplayText(nextDisplay);
    if (!isControlled) {
      setInternalIso(nextIso);
    }
    onValueChange?.(nextIso);
  }

  function handleTextChange(raw: string) {
    const masked = applyBrDateMask(raw);
    setDisplayText(masked);
    if (masked === "") {
      if (!isControlled) setInternalIso("");
      onValueChange?.("");
      return;
    }
    const parsedIso = brToYmd(masked);
    if (parsedIso) {
      if (!isControlled) setInternalIso(parsedIso);
      onValueChange?.(parsedIso);
    }
  }

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <input type="hidden" name={name} value={isoValue} required={required} />

      <Input
        id={id}
        type="text"
        inputMode="numeric"
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        value={shownText}
        onChange={(e) => handleTextChange(e.target.value)}
        className="h-11 min-h-11 flex-1 rounded-[var(--radius-field)] border-[var(--color-borda)] bg-[var(--color-branco)] text-base"
      />

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={disabled}
              aria-label="Abrir calendário"
              className="h-11 min-h-11 w-11 min-w-11 shrink-0 rounded-[var(--radius-field)] border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
            />
          }
        >
          <CalendarIcon aria-hidden="true" weight="light" className="size-5" />
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={6}
          className="w-auto rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-2 shadow-lg ring-0"
        >
          <Calendar
            mode="single"
            locale={ptBR}
            selected={selectedDate}
            defaultMonth={selectedDate}
            onSelect={(date) => {
              if (date) {
                const ymd = formatCivilDateYmd(date);
                commitIso(ymd, ymdToBr(ymd));
                setOpen(false);
              }
            }}
          />
        </PopoverContent>
      </Popover>

      {!required && (isoValue || shownText) && !disabled && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Limpar data"
          onClick={() => commitIso("", "")}
          className="h-11 min-h-11 w-11 min-w-11 shrink-0"
        >
          <XIcon aria-hidden="true" weight="light" className="size-4" />
        </Button>
      )}
    </div>
  );
}
