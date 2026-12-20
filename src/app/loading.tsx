import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-marfim)]"
    >
      <Spinner size="size-8" />
      <span className="sr-only">Carregando...</span>
    </div>
  );
}
