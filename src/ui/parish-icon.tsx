interface ParishIconProps {
  readonly className?: string;
}

/**
 * Emblema da paróquia renderizado via máscara sobre `/icon.svg` para
 * acompanhar a cor de fundo definida via classes (incluindo o tema litúrgico).
 */
export function ParishIcon({ className = "" }: ParishIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`block aspect-[587/524] shrink-0 ${className}`.trim()}
      style={{
        maskImage: "url(/icon.svg)",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        maskSize: "contain",
        WebkitMaskImage: "url(/icon.svg)",
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        WebkitMaskSize: "contain",
      }}
    />
  );
}
