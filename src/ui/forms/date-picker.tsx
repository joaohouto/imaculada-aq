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
  return new Date(y, m - 1, d);
}

function formatCivilDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function DatePicker({
  id,
  name,
  defaultValue = "",
  value: controlledValue,
  onValueChange,
  placeholder = "AAAA-MM-DD",
  required = false,
  disabled = false,
  className = "",
}: DatePickerProps) {
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] =
    React.useState<string>(defaultValue);
  const [open, setOpen] = React.useState(false);

  const currentValue = isControlled ? controlledValue : internalValue;
  const selectedDate = parseCivilDate(currentValue);

  function updateValue(next: string) {
    if (!isControlled) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  }

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <Input
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        pattern="\d{4}-\d{2}-\d{2}"
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        value={currentValue}
        onChange={(e) => updateValue(e.target.value)}
        className="min-h-11 flex-1 bg-[var(--color-branco)]"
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
              className="min-h-11 min-w-11 shrink-0 rounded-[var(--radius-field)] border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-mariano)] hover:bg-[var(--color-pedra)]"
            />
          }
        >
          <CalendarIcon aria-hidden="true" weight="fill" className="size-5" />
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-auto bg-[var(--color-branco)] p-2"
        >
          <Calendar
            mode="single"
            locale={ptBR}
            selected={selectedDate}
            defaultMonth={selectedDate}
            onSelect={(date) => {
              if (date) {
                updateValue(formatCivilDateYmd(date));
                setOpen(false);
              }
            }}
          />
        </PopoverContent>
      </Popover>

      {!required && currentValue && !disabled && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Limpar data"
          onClick={() => updateValue("")}
          className="min-h-11 min-w-11 shrink-0"
        >
          <XIcon aria-hidden="true" weight="fill" className="size-4" />
        </Button>
      )}
    </div>
  );
}
