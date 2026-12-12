"use client";

import * as React from "react";
import { CaretDownIcon } from "@phosphor-icons/react";

export interface FaqItem {
  readonly q: string;
  readonly a: string;
}

export function SacramentFaq({
  items,
}: {
  readonly items: readonly FaqItem[];
}) {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <div className="divide-y divide-[var(--color-borda)] rounded-[var(--radius-card)] border border-[var(--color-borda)] bg-[var(--color-branco)]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `sacrament-faq-panel-${idx}`;
        const buttonId = `sacrament-faq-btn-${idx}`;

        return (
          <div key={item.q}>
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[var(--color-azul-profundo)] transition-colors hover:bg-[var(--color-pedra)]/60"
              >
                <span>{item.q}</span>
                <CaretDownIcon
                  aria-hidden="true"
                  weight="regular"
                  className={`size-5 shrink-0 text-[var(--color-azul-mariano)] transition-transform duration-150 ease-[var(--ease-out)] ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
              inert={!isOpen || undefined}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[var(--ease-out)] ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-4 text-base leading-relaxed text-[var(--color-tinta)]">
                  {item.a}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
