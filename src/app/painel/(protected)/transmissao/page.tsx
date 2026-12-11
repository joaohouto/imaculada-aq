import { redirect } from "next/navigation";
import {
  BroadcastIcon,
  CheckCircleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { can } from "@/domain/permissions/can";
import {
  formatCivilDateLongPtBr,
  formatTimePtBr,
} from "@/domain/time/civil-date";
import { getSessionUser } from "@/server/auth/session";
import { getPublicLivestreamContext } from "@/server/services/livestream-service";
import { cancelLivestreamAction, undoCancelLivestreamAction } from "./actions";

export const dynamic = "force-dynamic";

function resolveNowForPanel(agoraParam?: string): Date {
  if (
    agoraParam &&
    process.env.NODE_ENV !== "production" &&
    process.env.E2E_FAKE_AUTH === "true"
  ) {
    const parsed = new Date(agoraParam);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

export default async function PanelLivestreamPage({
  searchParams,
}: {
  readonly searchParams: Promise<{
    ok?: string;
    erro?: string;
    agora?: string;
  }>;
}) {
  const actor = await getSessionUser();
  if (!actor) {
    redirect("/painel/entrar");
  }
  if (!can(actor, "read", { type: "livestream_override" })) {
    redirect("/painel/proibido");
  }

  const params = await searchParams;
  const now = resolveNowForPanel(params.agora);
  const context = await getPublicLivestreamContext(now);

  const plannedSlots = context.resolvedDays.flatMap((day) =>
    day.items.flatMap((item) =>
      item.slots
        .filter((slot) => slot.broadcastPlanned)
        .map((slot) => ({
          date: day.date,
          slot,
          override: context.overrides.find(
            (o) => o.slotId === slot.id && o.date === day.date,
          ),
        })),
    ),
  );

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Transmissão ao vivo</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          Marque quando não houver transmissão em uma missa prevista. O aviso
          aparece imediatamente na Home e em /transmissao e pode ser desfeito
          com um clique.
        </p>
      </div>

      {params.ok && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
        >
          <CheckCircleIcon
            aria-hidden="true"
            weight="fill"
            className="size-5"
          />
          <span>{params.ok}</span>
        </div>
      )}

      {params.erro && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-alerta)] bg-[var(--color-marfim)] px-4 py-3 text-sm font-semibold text-[var(--color-alerta)]"
        >
          <WarningCircleIcon
            aria-hidden="true"
            weight="fill"
            className="size-5"
          />
          <span>{params.erro}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <BroadcastIcon
              aria-hidden="true"
              weight="fill"
              className="size-5"
            />
            Próximas transmissões previstas (7 dias)
          </CardTitle>
          <CardDescription>
            Faixas marcadas com &ldquo;transmissão prevista&rdquo; nos horários
            da paróquia.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {plannedSlots.length === 0 ? (
            <p className="text-base text-[var(--color-tinta-suave)]">
              Nenhuma faixa com transmissão prevista nos próximos 7 dias.
            </p>
          ) : (
            plannedSlots.map(({ date, slot, override }) => {
              const isToday = date === context.today;
              const isCancelled = Boolean(override);

              return (
                <div
                  key={`${date}-${slot.id}`}
                  className="flex flex-col gap-3 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-marfim)] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold capitalize text-[var(--color-azul-profundo)]">
                        {formatCivilDateLongPtBr(date)}
                      </span>
                      <span className="font-bold text-[var(--color-tinta)]">
                        · {formatTimePtBr(slot.start)}
                      </span>
                      {slot.label && (
                        <span className="text-sm text-[var(--color-tinta-suave)]">
                          ({slot.label})
                        </span>
                      )}
                      {isToday && <Badge variant="secondary">Hoje</Badge>}
                      {isCancelled && (
                        <Badge variant="destructive">Cancelada</Badge>
                      )}
                    </div>
                    {override?.note && (
                      <p className="text-sm text-[var(--color-tinta-suave)]">
                        Aviso: {override.note}
                      </p>
                    )}
                  </div>

                  {isCancelled ? (
                    <form action={undoCancelLivestreamAction}>
                      <input type="hidden" name="slotId" value={slot.id} />
                      <input type="hidden" name="date" value={date} />
                      <Button type="submit" variant="outline" size="sm">
                        Desfazer cancelamento
                      </Button>
                    </form>
                  ) : (
                    <form
                      action={cancelLivestreamAction}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <input type="hidden" name="slotId" value={slot.id} />
                      <input type="hidden" name="date" value={date} />
                      <Input
                        name="note"
                        aria-label={`Motivo opcional para ${date}`}
                        placeholder="Motivo opcional"
                        className="min-h-11 w-48 bg-[var(--color-branco)]"
                      />
                      <Button type="submit" variant="destructive" size="sm">
                        {isToday
                          ? "Hoje não haverá transmissão"
                          : "Cancelar transmissão"}
                      </Button>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </section>
  );
}
