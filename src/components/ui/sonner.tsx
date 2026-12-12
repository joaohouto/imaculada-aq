"use client";

import type * as React from "react";
import {
  CheckCircleIcon,
  InfoIcon,
  SpinnerIcon,
  WarningIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      duration={6000}
      closeButton
      containerAriaLabel="Notificações"
      className="toaster group"
      icons={{
        success: <CheckCircleIcon weight="regular" className="size-4" />,
        info: <InfoIcon weight="regular" className="size-4" />,
        warning: <WarningIcon weight="regular" className="size-4" />,
        error: <XCircleIcon weight="regular" className="size-4" />,
        loading: (
          <SpinnerIcon weight="regular" className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--color-branco)",
          "--normal-text": "var(--color-tinta)",
          "--normal-border": "var(--color-borda)",
          "--border-radius": "var(--radius-field)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
