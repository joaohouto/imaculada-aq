"use client";

import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";

export interface FormActionState {
  readonly ok?: string;
  readonly error?: string;
  readonly submittedAt?: number;
}

export const INITIAL_FORM_STATE: FormActionState = {};

export function FormFeedback({ state }: { readonly state: FormActionState }) {
  if (!state.ok && !state.error) {
    return null;
  }

  if (state.error) {
    return (
      <div
        role="alert"
        className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] px-4 py-3 text-sm font-semibold text-[var(--color-alerta)]"
      >
        <WarningCircleIcon
          aria-hidden="true"
          weight="fill"
          className="size-5 shrink-0"
        />
        <span>{state.error}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
    >
      <CheckCircleIcon
        aria-hidden="true"
        weight="fill"
        className="size-5 shrink-0"
      />
      <span>{state.ok}</span>
    </div>
  );
}
