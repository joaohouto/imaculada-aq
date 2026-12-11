import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { InfoIcon, WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";

export function ContentQuote({
  children,
  cite,
}: {
  readonly children: ReactNode;
  readonly cite?: string;
}) {
  return (
    <figure className="my-6 max-w-[68ch] rounded-[var(--radius-field)] border-l-4 border-[var(--color-dourado)] bg-[var(--color-pedra)] px-5 py-4">
      <blockquote className="text-lg italic text-[var(--color-azul-profundo)]">
        {children}
      </blockquote>
      {cite && (
        <figcaption className="mt-2 text-sm font-semibold text-[var(--color-tinta-suave)]">
          — {cite}
        </figcaption>
      )}
    </figure>
  );
}

export function ContentNotice({
  title,
  tone = "info",
  children,
}: {
  readonly title?: string;
  readonly tone?: "info" | "alert";
  readonly children: ReactNode;
}) {
  const isAlert = tone === "alert";
  return (
    <aside
      className={
        isAlert
          ? "my-6 max-w-[68ch] rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] p-4 text-[var(--color-alerta)]"
          : "my-6 max-w-[68ch] rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-4 text-[var(--color-tinta)]"
      }
    >
      <div className="flex items-start gap-3">
        {isAlert ? (
          <WarningCircleIcon
            aria-hidden="true"
            weight="light"
            className="mt-1 size-5 shrink-0"
          />
        ) : (
          <InfoIcon
            aria-hidden="true"
            weight="light"
            className="mt-1 size-5 shrink-0 text-[var(--color-azul-mariano)]"
          />
        )}
        <div className="space-y-1 text-base">
          {title && (
            <p className="font-semibold text-[var(--color-azul-profundo)]">
              {title}
            </p>
          )}
          <div>{children}</div>
        </div>
      </div>
    </aside>
  );
}

export function ContentTimeline({
  children,
}: {
  readonly children: ReactNode;
}) {
  return (
    <ol className="my-8 max-w-[68ch] space-y-6 border-l-2 border-[var(--color-dourado)] pl-6">
      {children}
    </ol>
  );
}

export function TimelineItem({
  when,
  title,
  children,
}: {
  readonly when: string;
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <li className="relative space-y-1">
      <span
        aria-hidden="true"
        className="absolute -left-[31px] top-1.5 size-3 rounded-full border-2 border-[var(--color-azul-profundo)] bg-[var(--color-dourado)]"
      />
      <p className="text-sm font-bold tracking-wide text-[var(--color-azul-mariano)]">
        {when}
      </p>
      <h3 className="font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-azul-profundo)]">
        {title}
      </h3>
      <div className="text-base text-[var(--color-tinta)]">{children}</div>
    </li>
  );
}

/**
 * Marcador de conteúdo pendente (`TODO(conteudo)`).
 * Visível apenas em ambiente de desenvolvimento/teste; omitido em produção.
 */
export function ContentPending({ item }: { readonly item: string }) {
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <aside className="my-4 max-w-[68ch] rounded-[var(--radius-field)] border border-dashed border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm text-[var(--color-azul-profundo)]">
      <strong>Conteúdo pendente (TODO(conteudo)):</strong> {item}
    </aside>
  );
}

export const mdxComponents = {
  ContentQuote,
  ContentNotice,
  ContentTimeline,
  TimelineItem,
  ContentPending,
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      className="mt-10 mb-3 font-[family-name:var(--font-title)] text-2xl font-semibold text-[var(--color-azul-profundo)]"
      {...props}
    />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3
      className="mt-6 mb-2 font-[family-name:var(--font-title)] text-xl font-semibold text-[var(--color-azul-profundo)]"
      {...props}
    />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p
      className="my-4 max-w-[68ch] text-lg leading-relaxed text-[var(--color-tinta)]"
      {...props}
    />
  ),
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className="my-4 max-w-[68ch] list-disc space-y-2 pl-6 text-lg text-[var(--color-tinta)]"
      {...props}
    />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className="my-4 max-w-[68ch] list-decimal space-y-2 pl-6 text-lg text-[var(--color-tinta)]"
      {...props}
    />
  ),
  a: (props: ComponentPropsWithoutRef<"a">) => (
    <a
      className="font-semibold text-[var(--color-azul-mariano)] underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
      {...props}
    />
  ),
  hr: (props: ComponentPropsWithoutRef<"hr">) => (
    <hr className="my-8 border-[var(--color-borda)]" {...props} />
  ),
};
