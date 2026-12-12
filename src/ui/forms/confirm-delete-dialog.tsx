"use client";

import * as React from "react";
import { TrashIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { FormActionState } from "@/ui/forms/form-feedback";

const INITIAL_STATE: FormActionState = {};

export interface ConfirmDeleteDialogProps {
  readonly action: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  readonly hiddenFields: Record<string, string>;
  readonly itemLabel: string;
  readonly entityLabel: string;
  readonly triggerLabel?: string;
  readonly triggerSize?: "sm" | "default";
}

export function ConfirmDeleteDialog({
  action,
  hiddenFields,
  itemLabel,
  entityLabel,
  triggerLabel = "Excluir",
  triggerSize = "sm",
}: ConfirmDeleteDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [, formAction, pending] = React.useActionState(
    async (prev: FormActionState, formData: FormData) => {
      const res = await action(prev, formData);
      if (res.error) {
        toast.error(res.error, {
          id: `err:${res.submittedAt ?? ""}:${res.error}`,
        });
      } else if (res.ok) {
        toast.success(res.ok, { id: `ok:${res.submittedAt ?? ""}:${res.ok}` });
        setOpen(false);
      }
      return res;
    },
    INITIAL_STATE,
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant="destructive" size={triggerSize} />
        }
      >
        <TrashIcon aria-hidden="true" weight="regular" className="size-4" />
        {triggerLabel}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Excluir {entityLabel}</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja excluir definitivamente{" "}
            <strong className="font-semibold text-[var(--color-azul-profundo)]">
              {itemLabel}
            </strong>
            ? Esta ação não pode ser desfeita, mas um instantâneo do registro
            permanecerá salvo no log de auditoria.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          {Object.entries(hiddenFields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Excluindo..." : "Confirmar exclusão"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
