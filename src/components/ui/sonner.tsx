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
      className="toaster group"
      icons={{
        success: <CheckCircleIcon weight="light" className="size-4" />,
        info: <InfoIcon weight="light" className="size-4" />,
        warning: <WarningIcon weight="light" className="size-4" />,
        error: <XCircleIcon weight="light" className="size-4" />,
        loading: <SpinnerIcon weight="light" className="size-4 animate-spin" />,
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
