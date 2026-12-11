"use client";

import * as React from "react";
import { PlusIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const DialogCloseContext = React.createContext<(() => void) | null>(null);

export function useCloseParentDialog(): (() => void) | null {
  return React.useContext(DialogCloseContext);
}

export interface CreateDialogProps {
  readonly triggerLabel: string;
  readonly title: string;
  readonly description?: string;
  readonly maxWidthClass?: string;
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly variant?: "default" | "outline" | "secondary";
  readonly children: React.ReactNode;
}

export function CreateDialog({
  triggerLabel,
  title,
  description,
  maxWidthClass = "sm:max-w-2xl",
  open: controlledOpen,
  onOpenChange,
  variant = "default",
  children,
}: CreateDialogProps) {
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(false);

  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const close = React.useCallback(() => setOpen(false), [setOpen]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant={variant} className="min-h-11 gap-2" />
        }
      >
        <PlusIcon aria-hidden="true" weight="light" className="size-4" />
        {triggerLabel}
      </DialogTrigger>
      <DialogContent className={maxWidthClass}>
        <DialogHeader>
          <DialogTitle className="font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-sm text-[var(--color-tinta-suave)]">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogCloseContext.Provider value={close}>
          <div className="pt-2">{children}</div>
        </DialogCloseContext.Provider>
      </DialogContent>
    </Dialog>
  );
}
