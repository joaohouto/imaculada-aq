"use client";

import * as React from "react";
import type { FooterThemeMode } from "@/domain/liturgy/footer-theme";
import {
  LITURGICAL_COLORS,
  LITURGICAL_COLOR_LABELS,
  type LiturgicalColor,
} from "@/domain/liturgy/types";
import { LiturgicalColorBadge } from "@/ui/liturgy/liturgical-color-badge";

const SWATCH_BG: Record<LiturgicalColor, string> = {
  green: "bg-[#124024]",
  violet: "bg-[#3b1a57]",
  white: "bg-[var(--color-pedra)] border border-[#7d5d10]",
  red: "bg-[#6b1212]",
  rose: "bg-[#6e1f3d]",
  gold: "bg-[#543d0a]",
};

export interface FooterThemeFieldProps {
  readonly defaultMode: FooterThemeMode;
  readonly defaultFixedColor?: LiturgicalColor;
  readonly todayLiturgicalColor?: LiturgicalColor;
  readonly todayLiturgicalLabel?: string;
}

export function FooterThemeField({
  defaultMode,
  defaultFixedColor = "green",
  todayLiturgicalColor,
  todayLiturgicalLabel,
}: FooterThemeFieldProps) {
  const [mode, setMode] = React.useState<FooterThemeMode>(defaultMode);
  const [fixedColor, setFixedColor] =
    React.useState<LiturgicalColor>(defaultFixedColor);

  return (
    <fieldset className="space-y-4 border-t border-[var(--color-borda)] pt-5 sm:col-span-2">
      <legend className="text-base font-semibold text-[var(--color-azul-profundo)]">
        Cor temática do site
      </legend>
      <p className="text-sm text-[var(--color-tinta-suave)]">
        Substitui a cor institucional (títulos, botões, links, logo e rodapé)
        pela cor litúrgica do dia ou por uma cor fixa. No Branco litúrgico
        (Natal/Páscoa), usa branco e dourado.
      </p>

      <input type="hidden" name="footerThemeMode" value={mode} />
      <input
        type="hidden"
        name="footerThemeColor"
        value={mode === "liturgical_fixed" ? fixedColor : ""}
      />

      <div
        role="radiogroup"
        aria-label="Cor temática do site"
        className="grid gap-3 sm:grid-cols-3"
      >
        <button
          type="button"
          role="radio"
          aria-checked={mode === "default"}
          onClick={() => setMode("default")}
          className={`flex cursor-pointer flex-col gap-1.5 border p-3.5 text-left transition-colors ${
            mode === "default"
              ? "border-[var(--color-azul-mariano)] bg-[var(--color-pedra)]"
              : "border-[var(--color-borda)] bg-[var(--color-branco)] hover:bg-[var(--color-pedra)]/60"
          }`}
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-azul-profundo)]">
            <span
              aria-hidden="true"
              className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                mode === "default"
                  ? "border-[var(--color-azul-mariano)]"
                  : "border-[var(--color-tinta-suave)]/60"
              }`}
            >
              {mode === "default" && (
                <span className="size-2 rounded-full bg-[var(--color-azul-mariano)]" />
              )}
            </span>
            Azul padrão
          </span>
          <span className="flex items-center gap-2 pl-6 text-xs text-[var(--color-tinta-suave)]">
            <span
              aria-hidden="true"
              className="inline-block size-3 shrink-0 bg-[#0a2a66]"
            />
            Cor institucional da paróquia
          </span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={mode === "liturgical_auto"}
          onClick={() => setMode("liturgical_auto")}
          className={`flex cursor-pointer flex-col gap-1.5 border p-3.5 text-left transition-colors ${
            mode === "liturgical_auto"
              ? "border-[var(--color-azul-mariano)] bg-[var(--color-pedra)]"
              : "border-[var(--color-borda)] bg-[var(--color-branco)] hover:bg-[var(--color-pedra)]/60"
          }`}
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-azul-profundo)]">
            <span
              aria-hidden="true"
              className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                mode === "liturgical_auto"
                  ? "border-[var(--color-azul-mariano)]"
                  : "border-[var(--color-tinta-suave)]/60"
              }`}
            >
              {mode === "liturgical_auto" && (
                <span className="size-2 rounded-full bg-[var(--color-azul-mariano)]" />
              )}
            </span>
            Cor litúrgica do dia
          </span>
          <span className="flex flex-wrap items-center gap-1.5 pl-6 text-xs text-[var(--color-tinta-suave)]">
            {todayLiturgicalColor ? (
              <>
                <span>Hoje:</span>
                <LiturgicalColorBadge color={todayLiturgicalColor} size="xs" />
                {todayLiturgicalLabel && (
                  <span className="truncate">{todayLiturgicalLabel}</span>
                )}
              </>
            ) : (
              "Atualiza automaticamente pela data"
            )}
          </span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={mode === "liturgical_fixed"}
          onClick={() => setMode("liturgical_fixed")}
          className={`flex cursor-pointer flex-col gap-1.5 border p-3.5 text-left transition-colors ${
            mode === "liturgical_fixed"
              ? "border-[var(--color-azul-mariano)] bg-[var(--color-pedra)]"
              : "border-[var(--color-borda)] bg-[var(--color-branco)] hover:bg-[var(--color-pedra)]/60"
          }`}
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-azul-profundo)]">
            <span
              aria-hidden="true"
              className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                mode === "liturgical_fixed"
                  ? "border-[var(--color-azul-mariano)]"
                  : "border-[var(--color-tinta-suave)]/60"
              }`}
            >
              {mode === "liturgical_fixed" && (
                <span className="size-2 rounded-full bg-[var(--color-azul-mariano)]" />
              )}
            </span>
            Cor litúrgica fixa
          </span>
          <span className="pl-6 text-xs text-[var(--color-tinta-suave)]">
            Escolha manualmente abaixo
          </span>
        </button>
      </div>

      {mode === "liturgical_fixed" && (
        <div className="space-y-2 border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-tinta-suave)]">
            Selecione a cor litúrgica do site
          </p>
          <div className="flex flex-wrap gap-2">
            {LITURGICAL_COLORS.map((color) => {
              const selected = fixedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFixedColor(color)}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-2 border px-3 py-1.5 text-sm font-semibold transition-colors ${
                    selected
                      ? "border-[var(--color-azul-mariano)] bg-[var(--color-branco)] text-[var(--color-azul-profundo)] ring-2 ring-[var(--color-azul-mariano)]/30"
                      : "border-[var(--color-borda)] bg-[var(--color-branco)] text-[var(--color-tinta)] hover:bg-[var(--color-marfim)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block size-3.5 shrink-0 ${SWATCH_BG[color]}`}
                  />
                  <span>{LITURGICAL_COLOR_LABELS[color]}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </fieldset>
  );
}
