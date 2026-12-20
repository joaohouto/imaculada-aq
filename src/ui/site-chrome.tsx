"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export interface SiteChromeProps {
  readonly header: ReactNode;
  readonly footer: ReactNode;
  readonly children: ReactNode;
}

const STANDALONE_ROUTES = new Set(["/links", "/tour-360"]);

export function SiteChrome({ header, footer, children }: SiteChromeProps) {
  const pathname = usePathname();
  const isStandalone = STANDALONE_ROUTES.has(pathname);

  if (isStandalone) {
    return (
      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>
    );
  }

  return (
    <>
      {header}
      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
