import {
  LITURGICAL_COLOR_LABELS,
  type LiturgicalColor,
} from "@/domain/liturgy/types";

const SWATCH_CLASS: Record<LiturgicalColor, string> = {
  green: "bg-[var(--lit-green)] border-[var(--lit-green)]",
  violet: "bg-[var(--lit-violet)] border-[var(--lit-violet)]",
  white: "bg-[var(--lit-white)] border-[var(--color-azul-profundo)]/60",
  red: "bg-[var(--lit-red)] border-[var(--lit-red)]",
  rose: "bg-[var(--lit-rose)] border-[var(--lit-rose)]",
  gold: "bg-[var(--lit-gold)] border-[var(--lit-gold)]",
};

/**
 * Marcador de cor litúrgica sempre acompanhado do nome da cor em texto (docs/10).
 * O branco possui contorno explícito para contraste >= 3:1.
 */
export function LiturgicalColorBadge({
  color,
  size = "sm",
}: {
  readonly color: LiturgicalColor;
  readonly size?: "xs" | "sm";
}) {
  const dotSize = size === "xs" ? "size-2.5" : "size-3";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-azul-profundo)]">
      <span
        aria-hidden="true"
        className={`inline-block shrink-0 rounded-full border ${dotSize} ${SWATCH_CLASS[color]}`}
      />
      <span>{LITURGICAL_COLOR_LABELS[color]}</span>
    </span>
  );
}
