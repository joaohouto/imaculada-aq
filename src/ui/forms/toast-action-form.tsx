"use client";

import * as React from "react";
import { toast } from "sonner";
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
 * Formulário client-side que executa Server Action sem sujar a URL com query params,
 * dispara toast do Sonner (sucesso/erro) mesmo quando revalidatePath desmonta o botão
 * e preserva os campos digitados quando ocorre erro de validação.
 */
export function ToastActionForm({
  action,
  className,
  resetOnSuccess = false,
  children,
}: ToastActionFormProps) {
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const [, startTransition] = React.useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (
      (submitter instanceof HTMLButtonElement ||
        submitter instanceof HTMLInputElement) &&
      submitter.name
    ) {
      formData.set(submitter.name, submitter.value);
    }

    startTransition(async () => {
      try {
        const result = await action(INITIAL_FORM_STATE, formData);
        if (result.error) {
          toast.error(result.error);
        } else if (result.ok) {
          toast.success(result.ok);
          if (resetOnSuccess) {
            formRef.current?.reset();
          }
        }
      } catch {
        toast.error("Não foi possível concluir a operação. Tente novamente.");
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className={className}>
      {children}
    </form>
  );
}
