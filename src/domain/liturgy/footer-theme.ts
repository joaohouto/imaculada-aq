import type { LiturgicalColor } from "./types";

export const FOOTER_THEME_MODES = [
  "default",
  "liturgical_auto",
  "liturgical_fixed",
] as const;

export type FooterThemeMode = (typeof FOOTER_THEME_MODES)[number];

export interface FooterThemeConfig {
  readonly mode: FooterThemeMode;
  readonly fixedColor?: LiturgicalColor;
}

export type ResolvedFooterTone = "default" | LiturgicalColor;

/**
 * Resolve o tom visual efetivo do rodapé com base na configuração salva no painel
 * e na cor litúrgica do dia (quando o modo automático está ativo).
 * Função pura (sem I/O nem relógio global).
 */
export function resolveFooterTone(
  config: FooterThemeConfig | undefined,
  todayLiturgicalColor?: LiturgicalColor | null,
): ResolvedFooterTone {
  const mode = config?.mode ?? "default";
  if (mode === "liturgical_auto") {
    return todayLiturgicalColor ?? "default";
  }
  if (mode === "liturgical_fixed") {
    return config?.fixedColor ?? "default";
  }
  return "default";
}
