import {
  GoogleLogoIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  "acesso-negado":
    "Acesso não autorizado. Apenas e-mails previamente cadastrados por um administrador podem entrar.",
  "sessao-invalida":
    "A tentativa de login expirou ou foi interrompida. Tente entrar novamente.",
  "falha-google":
    "Não foi possível concluir a autenticação com o Google. Tente novamente em instantes.",
};

export default async function PanelLoginPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ erro?: string }>;
}) {
  const params = await searchParams;
  const errorMessage = params.erro ? ERROR_MESSAGES[params.erro] : undefined;

  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card>
        <CardHeader className="space-y-2">
          <h1 className="text-2xl font-semibold">Entrar no painel</h1>
          <CardTitle className="sr-only">Acesso restrito da equipe</CardTitle>
          <CardDescription>
            Área restrita para secretaria, liturgia, Pascom e coordenadores de
            pastoral previamente cadastrados.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] p-3.5 text-sm font-semibold text-[var(--color-alerta)]"
            >
              <WarningCircleIcon
                aria-hidden="true"
                weight="light"
                className="mt-0.5 size-5 shrink-0"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <a
            href="/api/auth/google"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-[var(--radius-pill)] bg-[var(--color-azul-mariano)] px-5 py-2.5 text-base font-semibold text-[var(--color-branco)] hover:bg-[var(--color-azul-profundo)]"
          >
            <GoogleLogoIcon
              aria-hidden="true"
              weight="light"
              className="size-5"
            />
            Entrar com Google
          </a>
        </CardContent>
      </Card>
    </section>
  );
}
