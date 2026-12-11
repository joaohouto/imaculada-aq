/**
 * Espelho em TypeScript de src/ui/tokens.css para validação automatizada de contraste.
 * Qualquer mudança de cor deve ser feita em tokens.css e aqui juntos.
 */
export const COLORS = {
  azulProfundo: "#0a2a66",
  azulMariano: "#1f5fbf",
  celeste: "#4fa8e8",
  marfim: "#fdfcfa",
  pedra: "#f5f4f0",
  tinta: "#2a2a33",
  tintaSuave: "#4a5568",
  dourado: "#b8923a",
  ouroTexto: "#8a6a16",
  ouroClaro: "#e3c16f",
  rosaPetala: "#e8a0b8",
  alerta: "#9b1c1c",
  branco: "#ffffff",
  borda: "#e2dfd7",
} as const;

export type ColorToken = keyof typeof COLORS;

/**
 * Tokens estritamente decorativos: proibidos como cor de texto (docs/01).
 */
export const DECORATIVE_ONLY: readonly ColorToken[] = [
  "dourado",
  "celeste",
  "rosaPetala",
] as const;

export interface TextContrastPair {
  readonly label: string;
  readonly foreground: ColorToken;
  readonly background: ColorToken;
  /** true = texto grande (>= 18px negrito ou >= 24px), exige 3:1; false = exige 4,5:1 */
  readonly largeTextOnly?: boolean;
}

/**
 * Todos os pares "texto sobre fundo" autorizados no site.
 * O teste tests/unit/tokens-contrast.test.ts falha o build se algum par cair abaixo de AA.
 */
export const TEXT_PAIRS: readonly TextContrastPair[] = [
  {
    label: "azul-profundo em marfim",
    foreground: "azulProfundo",
    background: "marfim",
  },
  {
    label: "azul-profundo em pedra",
    foreground: "azulProfundo",
    background: "pedra",
  },
  {
    label: "azul-mariano em marfim",
    foreground: "azulMariano",
    background: "marfim",
  },
  {
    label: "azul-mariano em pedra",
    foreground: "azulMariano",
    background: "pedra",
  },
  {
    label: "branco em azul-mariano (botão primário)",
    foreground: "branco",
    background: "azulMariano",
  },
  {
    label: "branco em azul-profundo (rodapé/hero)",
    foreground: "branco",
    background: "azulProfundo",
  },
  {
    label: "tinta em marfim (texto corrido)",
    foreground: "tinta",
    background: "marfim",
  },
  {
    label: "tinta em pedra",
    foreground: "tinta",
    background: "pedra",
  },
  {
    label: "tinta-suave em marfim (texto secundário)",
    foreground: "tintaSuave",
    background: "marfim",
  },
  {
    label: "tinta-suave em pedra",
    foreground: "tintaSuave",
    background: "pedra",
  },
  {
    label: "ouro-texto em marfim (>= 18px)",
    foreground: "ouroTexto",
    background: "marfim",
    largeTextOnly: true,
  },
  {
    label: "ouro-claro em azul-profundo",
    foreground: "ouroClaro",
    background: "azulProfundo",
  },
  {
    label: "alerta em marfim",
    foreground: "alerta",
    background: "marfim",
  },
  {
    label: "branco em alerta (banner de alerta)",
    foreground: "branco",
    background: "alerta",
  },
] as const;
