"use client";

import * as React from "react";
import { toast } from "sonner";
import { useCloseParentDialog } from "@/ui/forms/create-dialog";
import {
  INITIAL_FORM_STATE,
  type FormActionState,
} from "@/ui/forms/form-feedback";

export interface ToastActionFormProps {
  readonly action: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly className?: string;
  readonly resetOnSuccess?: boolean;
  readonly children: React.ReactNode;
}

/**
 * Formulário client-side que executa Server Action via React 19 form action,
 * dispara toast do Sonner (sucesso/erro) sem sujar a URL com query params
 * e preserva os campos digitados quando ocorre erro de validação.
 */
export function ToastActionForm({
  action,
  className,
  resetOnSuccess = false,
  children,
}: ToastActionFormProps) {
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const closeDialog = useCloseParentDialog();

  async function handleAction(formData: FormData) {
    try {
      const result = await action(INITIAL_FORM_STATE, formData);
      if (result.error) {
        toast.error(result.error);
      } else if (result.ok) {
        toast.success(result.ok);
        if (resetOnSuccess) {
          formRef.current?.reset();
        }
        closeDialog?.();
      }
    } catch {
      toast.error("Não foi possível concluir a operação. Tente novamente.");
    }
  }

  return (
    <form ref={formRef} action={handleAction} className={className}>
      {children}
    </form>
  );
}
