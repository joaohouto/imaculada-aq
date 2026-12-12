import type { AuditAction } from "@/domain/enums";
import { can, type PermissionUser } from "@/domain/permissions/can";
import { ForbiddenError, ValidationError } from "@/lib/errors";
import {
  auditLogRepository,
  type AuditLogPage,
} from "@/server/repositories/audit-log.repository";
import {
  auditLogFilterSchema,
  createAuditLogSchema,
  type AuditLogDto,
  type CreateAuditLogInput,
} from "@/server/schemas/audit-log.schema";

export async function recordAudit(
  input: CreateAuditLogInput,
): Promise<AuditLogDto> {
  const parsed = createAuditLogSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError("Dados de auditoria inválidos.");
  }
  return auditLogRepository.create(parsed.data);
}

export async function listAuditLogs(
  actor: PermissionUser | null | undefined,
  rawFilter: Record<string, unknown> = {},
): Promise<AuditLogPage> {
  if (!can(actor, "read", { type: "audit_log" })) {
    throw new ForbiddenError(
      "Apenas administradores podem consultar o log de auditoria.",
    );
  }

  const parsed = auditLogFilterSchema.safeParse(rawFilter);
  if (!parsed.success) {
    throw new ValidationError("Filtros do log de auditoria inválidos.");
  }

  return auditLogRepository.list(parsed.data);
}

export interface WithAuditOptions<TResult> {
  readonly actorId?: string;
  readonly action: AuditAction;
  readonly entityType: string;
  readonly getEntityId: (result: TResult) => string;
  readonly getSummary: (result: TResult) => string;
  readonly getSnapshot?: (result: TResult) => Record<string, unknown>;
}

/**
 * Executa uma operação de escrita e registra automaticamente o AuditLog (sem IP)
 * somente quando a operação conclui com sucesso.
 */
export async function withAudit<TResult>(
  options: WithAuditOptions<TResult>,
  operation: () => Promise<TResult>,
): Promise<TResult> {
  const result = await operation();

  const snapshot = options.getSnapshot?.(result);

  await recordAudit({
    ...(options.actorId !== undefined ? { actorId: options.actorId } : {}),
    action: options.action,
    entityType: options.entityType,
    entityId: options.getEntityId(result),
    summary: options.getSummary(result),
    ...(snapshot !== undefined ? { snapshot } : {}),
  });

  return result;
}
