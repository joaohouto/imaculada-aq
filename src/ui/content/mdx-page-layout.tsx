import Link from "next/link";
import type { ReactNode } from "react";

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

export function MdxPageLayout({
  title,
  subtitle,
  breadcrumbs,
  children,
}: {
  readonly title: string;
  readonly subtitle?: string;
  readonly breadcrumbs: readonly BreadcrumbItem[];
  readonly children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav aria-label="Navegação estrutural" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-[var(--color-tinta-suave)]">
          {breadcrumbs.map((crumb, index) => (
            <li key={crumb.label} className="inline-flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="underline underline-offset-4 hover:text-[var(--color-azul-profundo)]"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="font-semibold text-[var(--color-tinta)]"
                >
                  {crumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <header className="mb-8 space-y-3 border-b border-[var(--color-borda)] pb-6">
        <h1 className="text-3xl font-semibold uppercase tracking-wide sm:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="max-w-[68ch] text-lg text-[var(--color-tinta-suave)]">
            {subtitle}
          </p>
        )}
      </header>

      <div>{children}</div>
    </article>
  );
}
