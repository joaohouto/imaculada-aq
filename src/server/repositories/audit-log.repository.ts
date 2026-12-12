import { Types } from "mongoose";
import {
  AuditLogModel,
  type AuditLogDocument,
} from "@/server/db/models/audit-log.model";
import type {
  AuditLogDto,
  AuditLogFilterInput,
  CreateAuditLogInput,
} from "@/server/schemas/audit-log.schema";

function toAuditLogDto(doc: AuditLogDocument): AuditLogDto {
  return {
    id: doc._id.toString(),
    ...(doc.actorId !== undefined ? { actorId: doc.actorId.toString() } : {}),
    action: doc.action,
    entityType: doc.entityType,
    entityId: doc.entityId,
    summary: doc.summary,
    ...(doc.snapshot !== undefined ? { snapshot: doc.snapshot } : {}),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export interface AuditLogPage {
  readonly items: AuditLogDto[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
  readonly totalPages: number;
}

export const auditLogRepository = {
  async create(input: CreateAuditLogInput): Promise<AuditLogDto> {
    const created = await AuditLogModel.create({
      ...(input.actorId !== undefined
        ? { actorId: new Types.ObjectId(input.actorId) }
        : {}),
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary,
      ...(input.snapshot !== undefined ? { snapshot: input.snapshot } : {}),
    });
    return toAuditLogDto(created.toObject());
  },

  async list(filter: AuditLogFilterInput): Promise<AuditLogPage> {
    const query: Record<string, unknown> = {};

    if (filter.entityType) {
      query.entityType = filter.entityType;
    }
    if (filter.action) {
      query.action = filter.action;
    }
    if (filter.fromDate || filter.toDate) {
      const createdAtRange: Record<string, Date> = {};
      if (filter.fromDate) {
        // Início do dia em America/Campo_Grande (-04:00)
        createdAtRange.$gte = new Date(`${filter.fromDate}T00:00:00.000-04:00`);
      }
      if (filter.toDate) {
        createdAtRange.$lte = new Date(`${filter.toDate}T23:59:59.999-04:00`);
      }
      query.createdAt = createdAtRange;
    }

    const skip = (filter.page - 1) * filter.pageSize;

    const [docs, total] = await Promise.all([
      AuditLogModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(filter.pageSize)
        .lean<AuditLogDocument[]>()
        .exec(),
      AuditLogModel.countDocuments(query).exec(),
    ]);

    return {
      items: docs.map(toAuditLogDto),
      total,
      page: filter.page,
      pageSize: filter.pageSize,
      totalPages: Math.max(1, Math.ceil(total / filter.pageSize)),
    };
  },
};
