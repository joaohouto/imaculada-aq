import {
  resolveCurrentLivestream,
  type CurrentLivestreamSummary,
  type ResolvedBroadcastDay,
} from "@/domain/livestream/livestream-state";
import { can, type PermissionUser } from "@/domain/permissions/can";
import { resolveSchedule } from "@/domain/schedule/resolve-schedule";
import {
  addDaysToCivilDate,
  toParishCivilDate,
} from "@/domain/time/civil-date";
import { ForbiddenError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { livestreamOverrideRepository } from "@/server/repositories/livestream-override.repository";
import {
  cancelLivestreamSchema,
  type LivestreamOverrideDto,
} from "@/server/schemas/livestream-override.schema";
import { getPublicScheduleBundle } from "./schedule-service";
import { getPublicSiteSettings } from "./site-settings-service";

export async function cancelLivestream(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<LivestreamOverrideDto> {
  if (!actor || !can(actor, "create", { type: "livestream_override" })) {
    throw new ForbiddenError(
      "Você não tem permissão para cancelar a transmissão.",
    );
  }

  const parsed = cancelLivestreamSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do cancelamento inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "livestream_override",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Transmissão cancelada manualmente para ${saved.date} (faixa ${saved.slotId}).`,
    },
    () =>
      livestreamOverrideRepository.upsertCancelled({
        slotId: parsed.data.slotId,
        date: parsed.data.date,
        ...(parsed.data.note !== undefined ? { note: parsed.data.note } : {}),
        createdBy: actor.id,
      }),
  );
}

export async function undoCancelLivestream(
  actor: PermissionUser | null | undefined,
  rawInput: { readonly slotId: string; readonly date: string },
): Promise<boolean> {
  if (!actor || !can(actor, "update", { type: "livestream_override" })) {
    throw new ForbiddenError(
      "Você não tem permissão para desfazer o cancelamento da transmissão.",
    );
  }

  const parsed = cancelLivestreamSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError("Dados inválidos para desfazer cancelamento.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "restore",
      entityType: "livestream_override",
      getEntityId: () => `${parsed.data.slotId}:${parsed.data.date}`,
      getSummary: () =>
        `Cancelamento da transmissão desfeito para ${parsed.data.date} (faixa ${parsed.data.slotId}).`,
    },
    () =>
      livestreamOverrideRepository.deleteBySlotAndDate(
        parsed.data.slotId,
        parsed.data.date,
      ),
  );
}

export interface PublicLivestreamContext {
  readonly today: string;
  readonly summary: CurrentLivestreamSummary;
  readonly youtubeChannelId: string;
  readonly youtubeChannelUrl: string;
  readonly resolvedDays: readonly ResolvedBroadcastDay[];
  readonly overrides: readonly LivestreamOverrideDto[];
}

export async function getPublicLivestreamContext(
  now: Date = new Date(),
): Promise<PublicLivestreamContext> {
  const today = toParishCivilDate(now);
  const endDate = addDaysToCivilDate(today, 7);

  const [settings, scheduleBundle] = await Promise.all([
    getPublicSiteSettings(),
    getPublicScheduleBundle(),
  ]);

  let overrides: LivestreamOverrideDto[] = [];
  if (isDbConnected() || process.env.MONGODB_URI) {
    try {
      if (!isDbConnected()) {
        await connectDb();
      }
      overrides = await livestreamOverrideRepository.listByDateRange(
        today,
        endDate,
      );
    } catch {
      overrides = [];
    }
  }

  const resolvedDays: ResolvedBroadcastDay[] = [];
  for (let offset = 0; offset <= 7; offset += 1) {
    const date = addDaysToCivilDate(today, offset);
    resolvedDays.push({
      date,
      items: resolveSchedule(
        date,
        scheduleBundle.entries,
        scheduleBundle.exceptions,
      ),
    });
  }

  const summary = resolveCurrentLivestream(
    now,
    resolvedDays,
    overrides,
    settings.livestream,
  );

  return {
    today,
    summary,
    youtubeChannelId: settings.youtubeChannelId,
    youtubeChannelUrl:
      settings.socials.youtube ??
      "https://www.youtube.com/@imaculadaconceicaoms",
    resolvedDays,
    overrides,
  };
}
