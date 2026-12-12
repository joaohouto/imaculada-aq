import { buildNextYearEditionDraft } from "@/domain/events/event-state";
import { can, type PermissionUser } from "@/domain/permissions/can";
import { resolveUniqueSlug } from "@/domain/slug/slugify";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { eventRepository } from "@/server/repositories/event.repository";
import {
  createEventOccurrenceSchema,
  createEventSeriesSchema,
  type EventOccurrenceDto,
  type EventSeriesDto,
} from "@/server/schemas/event.schema";

export interface AgendaBundle {
  readonly series: readonly EventSeriesDto[];
  readonly occurrences: readonly EventOccurrenceDto[];
}

export async function getPublicAgendaBundle(): Promise<AgendaBundle> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return { series: [], occurrences: [] };
  }
  try {
    if (!isDbConnected()) {
      await connectDb();
    }
    const [series, occurrences] = await Promise.all([
      eventRepository.listSeries(true),
      eventRepository.listOccurrences(),
    ]);
    return { series, occurrences };
  } catch {
    return { series: [], occurrences: [] };
  }
}

export async function getPublicEventEdition(
  seriesSlug: string,
  year: number,
): Promise<{
  readonly series: EventSeriesDto;
  readonly occurrence: EventOccurrenceDto;
} | null> {
  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    return null;
  }
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return null;
  }
  try {
    if (!isDbConnected()) {
      await connectDb();
    }
    const series = await eventRepository.findSeriesBySlug(seriesSlug);
    if (!series || !series.active) {
      return null;
    }
    const occurrence = await eventRepository.findOccurrenceBySeriesAndYear(
      series.id,
      year,
    );
    if (!occurrence) {
      return null;
    }
    return { series, occurrence };
  } catch {
    return null;
  }
}

export async function getPanelAgendaBundle(
  actor: PermissionUser | null | undefined,
): Promise<AgendaBundle> {
  if (!actor) {
    throw new ForbiddenError("Você não tem permissão para acessar a agenda.");
  }

  const isInstitutional = can(actor, "read", { type: "event" });
  const isCoordinator =
    actor.role === "coordinator" && actor.pastoralIds.length > 0;

  if (!isInstitutional && !isCoordinator) {
    throw new ForbiddenError("Você não tem permissão para acessar a agenda.");
  }

  const [allSeries, allOccurrences] = await Promise.all([
    eventRepository.listSeries(false),
    eventRepository.listOccurrences(),
  ]);

  if (isInstitutional) {
    return { series: allSeries, occurrences: allOccurrences };
  }

  const allowedSeries = allSeries.filter(
    (s) => s.pastoralId && actor.pastoralIds.includes(s.pastoralId),
  );
  const allowedIds = new Set(allowedSeries.map((s) => s.id));
  return {
    series: allowedSeries,
    occurrences: allOccurrences.filter((o) => allowedIds.has(o.seriesId)),
  };
}

export async function createEventSeries(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<EventSeriesDto> {
  const parsed = createEventSeriesSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da série de evento inválidos.",
    );
  }

  if (
    !actor ||
    !can(actor, "create", {
      type: "event",
      pastoralId: parsed.data.pastoralId,
    })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para criar esta série de evento.",
    );
  }

  const existing = await eventRepository.listSeries(false);
  const slug =
    parsed.data.slug ??
    resolveUniqueSlug(
      parsed.data.name,
      new Set(existing.map((item) => item.slug)),
      "evento",
    );

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "event_series",
      getEntityId: (created) => created.id,
      getSummary: (created) => `Série de evento criada: ${created.name}.`,
    },
    () => eventRepository.createSeries({ ...parsed.data, slug }),
  );
}

export async function createEventOccurrence(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<EventOccurrenceDto> {
  const parsed = createEventOccurrenceSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da edição do evento inválidos.",
    );
  }

  const series = await eventRepository.findSeriesById(parsed.data.seriesId);
  if (!series) {
    throw new NotFoundError("Série de evento não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "create", { type: "event", pastoralId: series.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para criar edições nesta série de evento.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "event_occurrence",
      getEntityId: (created) => created.id,
      getSummary: (created) =>
        `Edição ${created.year} criada para "${series.name}" (${created.status}).`,
    },
    () => eventRepository.createOccurrence(parsed.data),
  );
}

/**
 * UC16: cria a edição do ano seguinte a partir de uma edição existente,
 * mantendo local e programação com datas vazias e status "to_confirm".
 */
export async function createNextYearOccurrence(
  actor: PermissionUser | null | undefined,
  seriesId: string,
  fromYear: number,
): Promise<EventOccurrenceDto> {
  const series = await eventRepository.findSeriesById(seriesId);
  if (!series) {
    throw new NotFoundError("Série de evento não encontrada.");
  }

  if (
    !actor ||
    !can(actor, "create", { type: "event", pastoralId: series.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para criar a próxima edição deste evento.",
    );
  }

  const previous = await eventRepository.findOccurrenceBySeriesAndYear(
    seriesId,
    fromYear,
  );
  if (!previous) {
    throw new NotFoundError(`Edição de ${fromYear} não encontrada.`);
  }

  const draft = buildNextYearEditionDraft(previous);

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "event_occurrence",
      getEntityId: (created) => created.id,
      getSummary: (created) =>
        `Edição ${created.year} (a confirmar) clonada de ${fromYear} para "${series.name}".`,
    },
    () =>
      eventRepository.createOccurrence({
        seriesId: draft.seriesId,
        year: draft.year,
        ...(draft.location !== undefined ? { location: draft.location } : {}),
        status: "to_confirm",
        program: draft.program.map((d) => ({
          dayLabel: d.dayLabel,
          items: [...d.items],
        })),
      }),
  );
}

let eventSeedInFlight: Promise<number> | null = null;

/**
 * Seed idempotente das 8 séries confirmadas em docs/03 e docs/08 (sem datas futuras inventadas).
 */
export async function seedConfirmedEventSeries(): Promise<number> {
  if (eventSeedInFlight) {
    return eventSeedInFlight;
  }

  eventSeedInFlight = (async () => {
    const confirmedSeries = [
      {
        name: "Novena e Festa da Padroeira",
        slug: "novena-e-festa-da-padroeira",
        category: "parish" as const,
        description:
          "Novena e Festa em honra a Nossa Senhora da Imaculada Conceição, padroeira de Aquidauana.",
        typicalMonth: "novembro e dezembro",
        recurring: true,
        active: true,
      },
      {
        name: "Cerco de Jericó",
        slug: "cerco-de-jerico",
        category: "parish" as const,
        description: "Semana de oração e adoração na comunidade paroquial.",
        typicalMonth: "novembro",
        recurring: true,
        active: true,
      },
      {
        name: "Trilha da Fé",
        slug: "trilha-da-fe",
        category: "parish" as const,
        description: "Caminhada de fé e espiritualidade da comunidade.",
        recurring: true,
        active: true,
      },
      {
        name: "Segue-me",
        slug: "segue-me",
        category: "pastoral" as const,
        description: "Encontro de jovens com Cristo na paróquia.",
        recurring: true,
        active: true,
      },
      {
        name: "Crisma",
        slug: "crisma",
        category: "parish" as const,
        description: "Celebração anual do Sacramento da Crisma.",
        recurring: true,
        active: true,
      },
      {
        name: "Inflama Jovem",
        slug: "inflama-jovem",
        category: "pastoral" as const,
        description: "Encontro voltado à juventude paroquial.",
        recurring: true,
        active: true,
      },
      {
        name: "Corpus Christi",
        slug: "corpus-christi",
        category: "parish" as const,
        description: "Solenidade do Santíssimo Corpo e Sangue de Cristo.",
        recurring: true,
        active: true,
      },
      {
        name: "Semana Nacional da Família",
        slug: "semana-nacional-da-familia",
        category: "parish" as const,
        description:
          "Semana dedicada à oração e reflexão em torno das famílias.",
        typicalMonth: "agosto",
        recurring: true,
        active: true,
      },
    ];

    for (const item of confirmedSeries) {
      await eventRepository.upsertSeriesBySlug(item);
    }

    return confirmedSeries.length;
  })().finally(() => {
    eventSeedInFlight = null;
  });

  return eventSeedInFlight;
}

export async function setEventSeriesActive(
  actor: PermissionUser | null | undefined,
  seriesId: string,
  active: boolean,
): Promise<EventSeriesDto> {
  const existing = await eventRepository.findSeriesById(seriesId);
  if (!existing) throw new NotFoundError("Série de evento não encontrada.");

  if (
    !actor ||
    !can(actor, "archive", { type: "event", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para alterar o estado desta série de evento.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: active ? "restore" : "archive",
      entityType: "event_series",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Série de evento ${active ? "restaurada" : "arquivada"}: ${saved.name}.`,
    },
    async () => {
      const updated = await eventRepository.setSeriesActive(seriesId, active);
      if (!updated) throw new NotFoundError("Série de evento não encontrada.");
      return updated;
    },
  );
}

export async function deleteEventSeries(
  actor: PermissionUser | null | undefined,
  seriesId: string,
): Promise<EventSeriesDto> {
  const existing = await eventRepository.findSeriesById(seriesId);
  if (!existing) throw new NotFoundError("Série de evento não encontrada.");

  if (
    !actor ||
    !can(actor, "delete", { type: "event", pastoralId: existing.pastoralId })
  ) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir séries de evento definitivamente.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "event_series",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Série de evento excluída definitivamente: ${removed.name}.`,
      getSnapshot: (removed) => ({
        name: removed.name,
        slug: removed.slug,
        category: removed.category,
        description: removed.description,
        ...(removed.typicalMonth ? { typicalMonth: removed.typicalMonth } : {}),
        recurring: removed.recurring,
        active: removed.active,
      }),
    },
    async () => {
      const deleted = await eventRepository.deleteSeriesById(seriesId);
      if (!deleted) throw new NotFoundError("Série de evento não encontrada.");
      return existing;
    },
  );
}

export async function setEventOccurrenceStatus(
  actor: PermissionUser | null | undefined,
  occurrenceId: string,
  status: EventOccurrenceDto["status"],
): Promise<EventOccurrenceDto> {
  const existing = await eventRepository.findOccurrenceById(occurrenceId);
  if (!existing) throw new NotFoundError("Edição de evento não encontrada.");

  const series = await eventRepository.findSeriesById(existing.seriesId);
  if (
    !actor ||
    !can(actor, "archive", { type: "event", pastoralId: series?.pastoralId })
  ) {
    throw new ForbiddenError(
      "Você não tem permissão para alterar esta edição de evento.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: status === "cancelled" ? "archive" : "restore",
      entityType: "event_occurrence",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Edição ${saved.year} de "${series?.name ?? saved.seriesId}" marcada como ${saved.status}.`,
    },
    async () => {
      const updated = await eventRepository.updateOccurrenceStatus(
        occurrenceId,
        status,
      );
      if (!updated) throw new NotFoundError("Edição de evento não encontrada.");
      return updated;
    },
  );
}

export async function deleteEventOccurrence(
  actor: PermissionUser | null | undefined,
  occurrenceId: string,
): Promise<EventOccurrenceDto> {
  const existing = await eventRepository.findOccurrenceById(occurrenceId);
  if (!existing) throw new NotFoundError("Edição de evento não encontrada.");

  const series = await eventRepository.findSeriesById(existing.seriesId);
  if (
    !actor ||
    !can(actor, "delete", { type: "event", pastoralId: series?.pastoralId })
  ) {
    throw new ForbiddenError(
      "Apenas administradores podem excluir edições de evento definitivamente.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "event_occurrence",
      getEntityId: (removed) => removed.id,
      getSummary: (removed) =>
        `Edição ${removed.year} de "${series?.name ?? removed.seriesId}" excluída definitivamente.`,
      getSnapshot: (removed) => ({
        seriesId: removed.seriesId,
        year: removed.year,
        ...(removed.startDate ? { startDate: removed.startDate } : {}),
        ...(removed.endDate ? { endDate: removed.endDate } : {}),
        ...(removed.location ? { location: removed.location } : {}),
        status: removed.status,
      }),
    },
    async () => {
      const deleted = await eventRepository.deleteOccurrenceById(occurrenceId);
      if (!deleted) throw new NotFoundError("Edição de evento não encontrada.");
      return existing;
    },
  );
}
