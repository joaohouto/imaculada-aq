import type { ReactNode } from "react";
import { cn } from "cn";

export interface ArchFrameProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly framed?: boolean;
}

/**
 * Moldura em arco ogival inspirada no emblema da paróquia (docs/01).
 * Usar em fotos de destaque e cards principais de cada seção.
 */
export function ArchFrame({
  children,
  className,
  framed = true,
}: ArchFrameProps) {
  return (
    <div
      className={cn(
        "relative inline-block overflow-hidden",
        framed && "bg-[var(--color-dourado)] p-[2px] arch-ogival",
        className,
      )}
    >
      <div
        className={cn(
          "relative h-full w-full overflow-hidden bg-[var(--color-pedra)] arch-ogival",
        )}
      >
        {children}
      </div>
    </div>
  );
}
