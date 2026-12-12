"use client";

import * as React from "react";
import { toast } from "sonner";

export interface FormActionState {
  readonly ok?: string;
  readonly error?: string;
  readonly submittedAt?: number;
}

export const INITIAL_FORM_STATE: FormActionState = {};

/**
 * Dispara toasts do Sonner quando o estado de uma Server Action muda.
 * Mantém a URL 100% limpa (sem ?ok= ou ?erro=).
 */
export function FormFeedback({ state }: { readonly state: FormActionState }) {
  const lastShownRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const key = state.error
      ? `err:${state.submittedAt ?? ""}:${state.error}`
      : state.ok
        ? `ok:${state.submittedAt ?? ""}:${state.ok}`
        : null;

    if (!key || key === lastShownRef.current) {
      return;
    }
    lastShownRef.current = key;

    if (state.error) {
      toast.error(state.error, { id: key });
    } else if (state.ok) {
      toast.success(state.ok, { id: key });
    }
  }, [state.ok, state.error, state.submittedAt]);

  return null;
}
