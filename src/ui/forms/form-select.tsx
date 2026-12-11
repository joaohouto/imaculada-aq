"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface FormSelectOption {
  readonly value: string;
  readonly label: string;
}

export interface FormSelectProps {
  readonly id?: string;
  readonly name: string;
  readonly options: readonly FormSelectOption[];
  readonly defaultValue?: string;
  readonly value?: string;
  readonly onValueChange?: (value: string) => void;
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly className?: string;
  readonly ariaLabel?: string;
}

const EMPTY_SENTINEL = "__form_select_empty__";

function encodeValue(val: string | undefined): string | undefined {
  if (val === undefined) return undefined;
  return val === "" ? EMPTY_SENTINEL : val;
}

function decodeValue(val: string | null): string {
  if (!val || val === EMPTY_SENTINEL) return "";
  return val;
}

export function FormSelect({
  id,
  name,
  options,
  defaultValue,
  value: controlledValue,
  onValueChange,
  placeholder = "Selecione...",
  disabled = false,
  required = false,
  className = "",
  ariaLabel,
}: FormSelectProps) {
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = React.useState<string>(
    defaultValue ?? options[0]?.value ?? "",
  );

  const currentValue = isControlled ? controlledValue : internalValue;
  const currentOption = options.find((opt) => opt.value === currentValue);

  function handleChange(next: string | null) {
    const decoded = decodeValue(next);
    if (!isControlled) {
      setInternalValue(decoded);
    }
    onValueChange?.(decoded);
  }

  return (
    <div className="relative w-full">
      <input
        type="hidden"
        name={name}
        value={currentValue}
        required={required}
      />
      <Select
        value={encodeValue(currentValue)}
        onValueChange={handleChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          aria-label={ariaLabel}
          className={`h-11 min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base text-[var(--color-tinta)] shadow-none hover:border-[var(--color-azul-mariano)]/60 focus-visible:border-[var(--color-azul-mariano)] focus-visible:ring-2 focus-visible:ring-[var(--color-azul-mariano)]/25 data-[size=default]:h-11 ${className}`}
        >
          <SelectValue placeholder={placeholder}>
            {currentOption ? currentOption.label : placeholder}
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          sideOffset={6}
          className="z-50 max-h-72 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] p-1 shadow-lg ring-0"
        >
          {options.map((opt) => (
            <SelectItem
              key={opt.value === "" ? EMPTY_SENTINEL : opt.value}
              value={opt.value === "" ? EMPTY_SENTINEL : opt.value}
              className="min-h-10 cursor-pointer rounded-[6px] px-3 py-2 text-sm text-[var(--color-tinta)] focus:bg-[var(--color-pedra)] focus:text-[var(--color-azul-profundo)]"
            >
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
