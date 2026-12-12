"use client";

import * as React from "react";
import { ProhibitIcon } from "@phosphor-icons/react";
import { LINK_ICON_OPTIONS, LinkIcon } from "@/ui/links/link-icon";

export interface IconPickerProps {
  readonly id?: string;
  readonly name: string;
  readonly value: string;
  readonly onValueChange: (value: string) => void;
}

export function IconPicker({
  id,
  name,
  value,
  onValueChange,
}: IconPickerProps) {
  const selectedLabel =
    LINK_ICON_OPTIONS.find((opt) => opt.value === value)?.label ?? "Sem ícone";

  return (
    <div id={id} className="space-y-2">
      <input type="hidden" name={name} value={value} />
      <p className="text-xs text-[var(--color-tinta-suave)]">
        Selecionado:{" "}
        <strong className="text-[var(--color-azul-profundo)]">
          {selectedLabel}
        </strong>
      </p>
      <div
        role="radiogroup"
        aria-label="Escolha o ícone do botão"
        className="grid grid-cols-5 gap-1.5 sm:grid-cols-7"
      >
        {LINK_ICON_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value || "__none__"}
              type="button"
              role="radio"
              aria-checked={selected}
              title={opt.label}
              aria-label={opt.label}
              onClick={() => onValueChange(opt.value)}
              className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-[var(--radius-field)] border px-1.5 py-1.5 text-[11px] transition-colors ${
                selected
                  ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
                  : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]"
              }`}
            >
              {opt.value ? (
                <LinkIcon name={opt.value} className="size-5 shrink-0" />
              ) : (
                <ProhibitIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5 shrink-0 opacity-70"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
