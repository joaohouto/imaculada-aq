import { z } from "zod";
import { AUDIT_ACTIONS } from "@/domain/enums";
import { objectIdStringSchema } from "./user.schema";

export const createAuditLogSchema = z.object({
  actorId: objectIdStringSchema.optional(),
  action: z.enum(AUDIT_ACTIONS),
  entityType: z.string().trim().min(1).max(60),
  entityId: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(500),
  snapshot: z.record(z.string(), z.unknown()).optional(),
});

export type CreateAuditLogInput = z.infer<typeof createAuditLogSchema>;

export const auditLogFilterSchema = z.object({
  entityType: z.string().trim().min(1).optional(),
  action: z.enum(AUDIT_ACTIONS).optional(),
  fromDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inicial inválida (YYYY-MM-DD).")
    .optional(),
  toDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data final inválida (YYYY-MM-DD).")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export type AuditLogFilterInput = z.infer<typeof auditLogFilterSchema>;

export const auditLogDtoSchema = z.object({
  id: z.string(),
  actorId: z.string().optional(),
  action: z.enum(AUDIT_ACTIONS),
  entityType: z.string(),
  entityId: z.string(),
  summary: z.string(),
  snapshot: z.record(z.string(), z.unknown()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type AuditLogDto = z.infer<typeof auditLogDtoSchema>;
