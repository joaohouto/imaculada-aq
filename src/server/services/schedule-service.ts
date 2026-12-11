import { can, type PermissionUser } from "@/domain/permissions/can";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { communityRepository } from "@/server/repositories/community.repository";
import { scheduleEntryRepository } from "@/server/repositories/schedule-entry.repository";
import { scheduleExceptionRepository } from "@/server/repositories/schedule-exception.repository";
import type { CommunityDto } from "@/server/schemas/community.schema";
import {
  createScheduleEntrySchema,
  createScheduleExceptionSchema,
  type ScheduleEntryDto,
  type ScheduleExceptionDto,
} from "@/server/schemas/schedule.schema";

export interface ScheduleBundle {
  readonly communities: readonly CommunityDto[];
  readonly entries: readonly ScheduleEntryDto[];
  readonly exceptions: readonly ScheduleExceptionDto[];
  readonly lastUpdatedAt: Date | null;
}

export async function getPublicScheduleBundle(): Promise<ScheduleBundle> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return {
      communities: [],
      entries: [],
      exceptions: [],
      lastUpdatedAt: null,
    };
  }

  try {
    if (!isDbConnected()) {
      await connectDb();
    }
    const [communities, entries, exceptions] = await Promise.all([
      communityRepository.list(true),
      scheduleEntryRepository.list(true),
      scheduleExceptionRepository.list(true),
    ]);

    const dates = [
      ...entries.map((e) => e.updatedAt.getTime()),
      ...exceptions.map((e) => e.updatedAt.getTime()),
    ];
    const lastUpdatedAt =
      dates.length > 0 ? new Date(Math.max(...dates)) : null;

    return { communities, entries, exceptions, lastUpdatedAt };
  } catch {
    return {
      communities: [],
      entries: [],
      exceptions: [],
      lastUpdatedAt: null,
    };
  }
}

export async function getPanelScheduleBundle(
  actor: PermissionUser | null | undefined,
): Promise<ScheduleBundle> {
  if (!can(actor, "read", { type: "schedule" })) {
    throw new ForbiddenError("Você não tem permissão para gerenciar horários.");
  }

  const [communities, entries, exceptions] = await Promise.all([
    communityRepository.list(false),
    scheduleEntryRepository.list(false),
    scheduleExceptionRepository.list(false),
  ]);

  const dates = [
    ...entries.map((e) => e.updatedAt.getTime()),
    ...exceptions.map((e) => e.updatedAt.getTime()),
  ];

  return {
    communities,
    entries,
    exceptions,
    lastUpdatedAt: dates.length > 0 ? new Date(Math.max(...dates)) : null,
  };
}

export async function createScheduleEntry(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<ScheduleEntryDto> {
  if (!actor || !can(actor, "create", { type: "schedule" })) {
    throw new ForbiddenError("Você não tem permissão para criar horários.");
  }

  const parsed = createScheduleEntrySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do horário inválidos.",
    );
  }

  const community = await communityRepository.findById(parsed.data.communityId);
  if (!community) {
    throw new NotFoundError("Comunidade não encontrada.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "schedule_entry",
      getEntityId: (created) => created.id,
      getSummary: (created) =>
        `Horário regular criado (${created.type}, dia ${created.weekday}) em ${community.name}.`,
    },
    () => scheduleEntryRepository.create(parsed.data),
  );
}

export async function updateScheduleEntry(
  actor: PermissionUser | null | undefined,
  id: string,
  rawInput: unknown,
): Promise<ScheduleEntryDto> {
  if (!actor || !can(actor, "update", { type: "schedule" })) {
    throw new ForbiddenError("Você não tem permissão para editar horários.");
  }

  const parsed = createScheduleEntrySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados do horário inválidos.",
    );
  }

  const community = await communityRepository.findById(parsed.data.communityId);
  if (!community) {
    throw new NotFoundError("Comunidade não encontrada.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "update",
      entityType: "schedule_entry",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) =>
        `Horário regular atualizado (${updated.type}, dia ${updated.weekday}) em ${community.name}.`,
    },
    async () => {
      const updated = await scheduleEntryRepository.update(id, parsed.data);
      if (!updated) {
        throw new NotFoundError("Horário não encontrado.");
      }
      return updated;
    },
  );
}

export async function setScheduleEntryActive(
  actor: PermissionUser | null | undefined,
  id: string,
  active: boolean,
): Promise<ScheduleEntryDto> {
  if (!actor || !can(actor, "archive", { type: "schedule" })) {
    throw new ForbiddenError("Você não tem permissão para alterar horários.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: active ? "restore" : "archive",
      entityType: "schedule_entry",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) =>
        `Horário regular ${active ? "reativado" : "arquivado"} (${updated.type}, dia ${updated.weekday}).`,
    },
    async () => {
      const updated = await scheduleEntryRepository.setActive(id, active);
      if (!updated) {
        throw new NotFoundError("Horário não encontrado.");
      }
      return updated;
    },
  );
}

export async function deleteScheduleEntry(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<ScheduleEntryDto> {
  if (!actor || !can(actor, "archive", { type: "schedule" })) {
    throw new ForbiddenError("Você não tem permissão para excluir horários.");
  }

  const existing = await scheduleEntryRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Horário não encontrado.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "schedule_entry",
      getEntityId: () => existing.id,
      getSummary: () =>
        `Horário regular excluído (${existing.type}, dia ${existing.weekday}).`,
    },
    async () => {
      await scheduleEntryRepository.deleteById(id);
      return existing;
    },
  );
}

export async function createScheduleException(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<ScheduleExceptionDto> {
  if (!actor || !can(actor, "create", { type: "schedule" })) {
    throw new ForbiddenError(
      "Você não tem permissão para criar exceções de horário.",
    );
  }

  const parsed = createScheduleExceptionSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da exceção inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "schedule_exception",
      getEntityId: (created) => created.id,
      getSummary: (created) =>
        `Exceção "${created.title}" (${created.mode}) criada para ${created.startDate} a ${created.endDate}.`,
    },
    () => scheduleExceptionRepository.create(parsed.data),
  );
}

export async function setScheduleExceptionActive(
  actor: PermissionUser | null | undefined,
  id: string,
  active: boolean,
): Promise<ScheduleExceptionDto> {
  if (!actor || !can(actor, "archive", { type: "schedule" })) {
    throw new ForbiddenError(
      "Você não tem permissão para alterar exceções de horário.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: active ? "restore" : "archive",
      entityType: "schedule_exception",
      getEntityId: (updated) => updated.id,
      getSummary: (updated) =>
        `Exceção "${updated.title}" ${active ? "reativada" : "arquivada"}.`,
    },
    async () => {
      const updated = await scheduleExceptionRepository.setActive(id, active);
      if (!updated) {
        throw new NotFoundError("Exceção de horário não encontrada.");
      }
      return updated;
    },
  );
}

export async function deleteScheduleException(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<ScheduleExceptionDto> {
  if (!actor || !can(actor, "archive", { type: "schedule" })) {
    throw new ForbiddenError(
      "Você não tem permissão para excluir exceções de horário.",
    );
  }

  const existing = await scheduleExceptionRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Exceção de horário não encontrada.");
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "schedule_exception",
      getEntityId: () => existing.id,
      getSummary: () => `Exceção "${existing.title}" excluída.`,
    },
    async () => {
      await scheduleExceptionRepository.deleteById(id);
      return existing;
    },
  );
}

let seedInFlight: Promise<{
  readonly communitiesCount: number;
  readonly entriesSeeded: number;
}> | null = null;

/**
 * Seed idempotente dos fatos confirmados em docs/03 e docs/08 (E3-6).
 * Serializado em memória para evitar duplicação sob requisições concorrentes.
 */
export async function seedConfirmedSchedules(): Promise<{
  readonly communitiesCount: number;
  readonly entriesSeeded: number;
}> {
  if (seedInFlight) {
    return seedInFlight;
  }

  seedInFlight = runSeedConfirmedSchedules().finally(() => {
    seedInFlight = null;
  });

  return seedInFlight;
}

async function runSeedConfirmedSchedules(): Promise<{
  readonly communitiesCount: number;
  readonly entriesSeeded: number;
}> {
  const confirmedCommunities = [
    {
      name: "Igreja Matriz",
      slug: "igreja-matriz",
      address: "Aquidauana-MS",
      active: true,
    },
    {
      name: "Comunidade Sagrada Família",
      slug: "sagrada-familia",
      address: "Aquidauana-MS",
      active: true,
    },
    {
      name: "Comunidade Santo Antônio",
      slug: "santo-antonio",
      address: "Aquidauana-MS",
      active: true,
    },
    {
      name: "Comunidade São Pedro",
      slug: "sao-pedro",
      address: "Aquidauana-MS",
      active: true,
    },
    {
      name: "Comunidade Nossa Senhora do Perpétuo Socorro",
      slug: "nossa-senhora-do-perpetuo-socorro",
      address: "Rua Estevão Alves Corrêa, 1839, Bairro Alto, Aquidauana-MS",
      active: true,
    },
  ] as const;

  const communities = await Promise.all(
    confirmedCommunities.map((item) => communityRepository.upsertBySlug(item)),
  );
  const matriz = communities.find((c) => c.slug === "igreja-matriz");
  if (!matriz) {
    throw new Error("Comunidade Igreja Matriz não encontrada após seed.");
  }

  const existingCount = await scheduleEntryRepository.count();
  if (existingCount > 0) {
    return { communitiesCount: communities.length, entriesSeeded: 0 };
  }

  // Horários confirmados em docs/03 e docs/08
  const confirmedEntries = [
    {
      type: "mass" as const,
      weekday: 0, // Domingo
      communityId: matriz.id,
      slots: [
        { start: "08:30", broadcastPlanned: false },
        { start: "19:30", broadcastPlanned: true },
      ],
      tags: [],
      active: true,
    },
    {
      type: "mass" as const,
      weekday: 4, // Quinta
      communityId: matriz.id,
      slots: [
        {
          start: "19:30",
          label: "Missa do Santíssimo",
          broadcastPlanned: true,
        },
      ],
      tags: ["adoration_after_communion" as const],
      note: "Adoração ao Santíssimo logo após a comunhão, dentro da missa.",
      active: true,
    },
    {
      type: "confession" as const,
      weekday: 4, // Quinta
      communityId: matriz.id,
      slots: [
        { start: "08:00", end: "11:00", broadcastPlanned: false },
        { start: "14:00", end: "17:00", broadcastPlanned: false },
      ],
      tags: [],
      active: true,
    },
    ...[1, 2, 3, 4, 5].map((weekday) => ({
      type: "office" as const,
      weekday,
      communityId: matriz.id,
      slots: [
        { start: "08:00", end: "11:00", broadcastPlanned: false },
        { start: "13:00", end: "17:30", broadcastPlanned: false },
      ],
      tags: [],
      locationNote: "Secretaria paroquial",
      note: "Vigente desde 03/11/2026.",
      active: true,
    })),
  ];

  for (const entry of confirmedEntries) {
    await scheduleEntryRepository.create(entry);
  }

  return {
    communitiesCount: communities.length,
    entriesSeeded: confirmedEntries.length,
  };
}
