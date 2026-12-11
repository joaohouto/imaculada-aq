import { redirect } from "next/navigation";
import {
  CheckCircleIcon,
  CrossIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CLERGY_ROLES, type ClergyRole } from "@/domain/enums";
import { can } from "@/domain/permissions/can";
import { getSessionUser } from "@/server/auth/session";
import { listPanelClergy } from "@/server/services/clergy-service";
import {
  createClergyAssignmentAction,
  createClergyMemberAction,
} from "./actions";

export const dynamic = "force-dynamic";

const ROLE_LABELS: Record<ClergyRole, string> = {
  parish_priest: "Pároco",
  parochial_vicar: "Vigário paroquial",
  deacon: "Diácono",
};

export default async function PanelClergyPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const actor = await getSessionUser();
  if (!actor) redirect("/painel/entrar");
  if (!can(actor, "read", { type: "clergy" })) redirect("/painel/proibido");

  const [data, params] = await Promise.all([
    listPanelClergy(actor),
    searchParams,
  ]);
  const clergyById = new Map(data.clergy.map((c) => [c.id, c] as const));

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Clero e atribuições</h1>
        <p className="max-w-[68ch] text-[var(--color-tinta-suave)]">
          A página pública de Párocos é derivada automaticamente: atribuição de
          Pároco sem data de término aparece como pároco atual.
        </p>
      </div>

      {params.ok && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-azul-mariano)] bg-[var(--color-pedra)] px-4 py-3 text-sm font-semibold text-[var(--color-azul-profundo)]"
        >
          <CheckCircleIcon
            aria-hidden="true"
            weight="bold"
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
            weight="bold"
            className="size-5"
          />
          <span>{params.erro}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <CrossIcon aria-hidden="true" weight="bold" className="size-5" />
            Cadastrar padre ou diácono
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={createClergyMemberAction}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5">
              <Label htmlFor="clergy-name">Nome</Label>
              <Input
                id="clergy-name"
                name="name"
                required
                placeholder="Ex.: Pe. Fulano"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="clergy-cong">Congregação (opcional)</Label>
              <Input
                id="clergy-cong"
                name="congregation"
                placeholder="Ex.: C.Ss.R."
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="clergy-bio">Biografia breve (opcional)</Label>
              <Input
                id="clergy-bio"
                name="bio"
                className="min-h-11 bg-[var(--color-branco)]"
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">Cadastrar membro</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {data.clergy.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Registrar atribuição</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              action={createClergyAssignmentAction}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <Label htmlFor="assign-clergy">Membro</Label>
                <select
                  id="assign-clergy"
                  name="clergyId"
                  required
                  className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base"
                >
                  {data.clergy.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-role">Função</Label>
                <select
                  id="assign-role"
                  name="role"
                  defaultValue="parish_priest"
                  className="min-h-11 w-full rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-branco)] px-3 py-2 text-base"
                >
                  {CLERGY_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-start">Início</Label>
                <Input
                  id="assign-start"
                  name="startDate"
                  type="date"
                  required
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-end">
                  Término (vazio = em exercício)
                </Label>
                <Input
                  id="assign-end"
                  name="endDate"
                  type="date"
                  className="min-h-11 bg-[var(--color-branco)]"
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit">Registrar atribuição</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-2xl font-semibold">
          Atribuições registradas ({data.assignments.length})
        </h2>
        {data.assignments.map((a) => (
          <Card key={a.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-2 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--color-azul-profundo)]">
                  {clergyById.get(a.clergyId)?.name ?? "Membro"}
                </span>
                <Badge variant="secondary">{ROLE_LABELS[a.role]}</Badge>
                {!a.endDate && <Badge variant="default">Em exercício</Badge>}
              </div>
              <span className="text-sm text-[var(--color-tinta-suave)]">
                {a.startDate} {a.endDate ? `a ${a.endDate}` : "— atual"}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
