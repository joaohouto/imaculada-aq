import { z } from "zod";
import {
  SCHEDULE_ENTRY_TYPES,
  SCHEDULE_EXCEPTION_MODES,
  SCHEDULE_TAGS,
} from "@/domain/enums";
import { isValidCivilDate, isValidTimeOfDay } from "@/domain/time/civil-date";
import { objectIdStringSchema } from "./user.schema";

export const civilDateSchema = z
  .string()
  .trim()
  .refine(isValidCivilDate, "Data inválida (use YYYY-MM-DD).");

export const timeOfDaySchema = z
  .string()
  .trim()
  .refine(isValidTimeOfDay, "Horário inválido (use HH:mm).");

export const timeSlotInputSchema = z
  .object({
    id: objectIdStringSchema.optional(),
    start: timeOfDaySchema,
    end: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      timeOfDaySchema.optional(),
    ),
    label: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.string().trim().max(120).optional(),
    ),
    broadcastPlanned: z.boolean().default(false),
  })
  .refine((slot) => !slot.end || slot.end > slot.start, {
    message: "Horário final deve ser maior que o inicial.",
    path: ["end"],
  });

export type TimeSlotInput = z.infer<typeof timeSlotInputSchema>;

export const createScheduleEntrySchema = z.object({
  type: z.enum(SCHEDULE_ENTRY_TYPES),
  weekday: z.coerce.number().int().min(0).max(6),
  communityId: objectIdStringSchema,
  slots: z
    .array(timeSlotInputSchema)
    .min(1, "Informe pelo menos uma faixa de horário."),
  tags: z.array(z.enum(SCHEDULE_TAGS)).default([]),
  locationNote: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(160).optional(),
  ),
  note: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(500).optional(),
  ),
  active: z.boolean().default(true),
});

export type CreateScheduleEntryInput = z.infer<
  typeof createScheduleEntrySchema
>;

export interface TimeSlotDto {
  readonly id: string;
  readonly start: string;
  readonly end?: string;
  readonly label?: string;
  readonly broadcastPlanned: boolean;
}

export interface ScheduleEntryDto {
  readonly id: string;
  readonly type: (typeof SCHEDULE_ENTRY_TYPES)[number];
  readonly weekday: number;
  readonly communityId: string;
  readonly slots: readonly TimeSlotDto[];
  readonly tags: readonly (typeof SCHEDULE_TAGS)[number][];
  readonly locationNote?: string;
  readonly note?: string;
  readonly active: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export const exceptionItemInputSchema = z.object({
  type: z.enum(SCHEDULE_ENTRY_TYPES),
  communityId: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    objectIdStringSchema.optional(),
  ),
  weekdays: z.array(z.coerce.number().int().min(0).max(6)).default([]),
  slots: z
    .array(timeSlotInputSchema)
    .min(1, "Informe pelo menos uma faixa de horário."),
  tags: z.array(z.enum(SCHEDULE_TAGS)).default([]),
  note: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(500).optional(),
  ),
});

export const createScheduleExceptionSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Informe um título para a exceção.")
      .max(160),
    startDate: civilDateSchema,
    endDate: civilDateSchema,
    mode: z.enum(SCHEDULE_EXCEPTION_MODES),
    scope: z.object({
      types: z.array(z.enum(SCHEDULE_ENTRY_TYPES)).default([]),
      communityId: z.preprocess(
        (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
        objectIdStringSchema.optional(),
      ),
    }),
    items: z.array(exceptionItemInputSchema).default([]),
    note: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.string().trim().max(500).optional(),
    ),
    active: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.endDate < data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "A data final deve ser igual ou posterior à data inicial.",
      });
    }
    if (data.mode === "cancel" && data.items.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["items"],
        message: "Exceções do tipo cancelamento não devem conter faixas.",
      });
    }
    if (
      (data.mode === "replace" || data.mode === "add") &&
      data.items.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["items"],
        message:
          "Exceções de substituição ou acréscimo exigem pelo menos um item.",
      });
    }
  });

export type CreateScheduleExceptionInput = z.infer<
  typeof createScheduleExceptionSchema
>;

export interface ExceptionItemDto {
  readonly type: (typeof SCHEDULE_ENTRY_TYPES)[number];
  readonly communityId?: string;
  readonly weekdays: readonly number[];
  readonly slots: readonly TimeSlotDto[];
  readonly tags: readonly (typeof SCHEDULE_TAGS)[number][];
  readonly note?: string;
}

export interface ScheduleExceptionDto {
  readonly id: string;
  readonly title: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly mode: (typeof SCHEDULE_EXCEPTION_MODES)[number];
  readonly scope: {
    readonly types: readonly (typeof SCHEDULE_ENTRY_TYPES)[number][];
    readonly communityId?: string;
  };
  readonly items: readonly ExceptionItemDto[];
  readonly note?: string;
  readonly active: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
