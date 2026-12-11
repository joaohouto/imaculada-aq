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
          className={`min-h-11 w-full rounded-[var(--radius-field)] border-[var(--color-borda)] bg-[var(--color-branco)] px-3 text-base text-[var(--color-tinta)] ${className}`}
        >
          <SelectValue placeholder={placeholder}>
            {currentOption ? currentOption.label : placeholder}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="z-50 max-h-72 bg-[var(--color-branco)]">
          {options.map((opt) => (
            <SelectItem
              key={opt.value === "" ? EMPTY_SENTINEL : opt.value}
              value={opt.value === "" ? EMPTY_SENTINEL : opt.value}
              className="min-h-10 cursor-pointer text-sm"
            >
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
