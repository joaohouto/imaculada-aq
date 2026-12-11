import { z } from "zod";
import { EVENT_CATEGORIES, EVENT_OCCURRENCE_STATUSES } from "@/domain/enums";
import { civilDateSchema, timeOfDaySchema } from "./schedule.schema";
import { objectIdStringSchema } from "./user.schema";

const optionalTrimmed = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(max).optional(),
  );

export const createEventSeriesSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do evento.").max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug inválido.")
    .optional(),
  category: z.enum(EVENT_CATEGORIES).default("parish"),
  description: z.string().trim().max(2000).default(""),
  pastoralId: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    objectIdStringSchema.optional(),
  ),
  typicalMonth: optionalTrimmed(80),
  recurring: z.boolean().default(true),
  active: z.boolean().default(true),
});

export type CreateEventSeriesInput = z.infer<typeof createEventSeriesSchema>;

export interface EventSeriesDto {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly category: (typeof EVENT_CATEGORIES)[number];
  readonly description: string;
  readonly pastoralId?: string;
  readonly typicalMonth?: string;
  readonly recurring: boolean;
  readonly active: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export const eventProgramDaySchema = z.object({
  dayLabel: z.string().trim().min(1).max(120),
  items: z.array(z.string().trim().min(1).max(240)).min(1),
});

export const createEventOccurrenceSchema = z
  .object({
    seriesId: objectIdStringSchema,
    year: z.coerce.number().int().min(1900).max(2100),
    startDate: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      civilDateSchema.optional(),
    ),
    endDate: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      civilDateSchema.optional(),
    ),
    startTime: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      timeOfDaySchema.optional(),
    ),
    endTime: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      timeOfDaySchema.optional(),
    ),
    location: optionalTrimmed(200),
    status: z.enum(EVENT_OCCURRENCE_STATUSES).default("to_confirm"),
    program: z.array(eventProgramDaySchema).default([]),
  })
  .superRefine((data, ctx) => {
    if (data.status === "confirmed" && !data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["startDate"],
        message: "Edições confirmadas precisam de uma data inicial.",
      });
    }
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "A data final deve ser igual ou posterior à data inicial.",
      });
    }
  });

export type CreateEventOccurrenceInput = z.infer<
  typeof createEventOccurrenceSchema
>;

export interface EventOccurrenceDto {
  readonly id: string;
  readonly seriesId: string;
  readonly year: number;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly startTime?: string;
  readonly endTime?: string;
  readonly location?: string;
  readonly status: (typeof EVENT_OCCURRENCE_STATUSES)[number];
  readonly program: readonly {
    readonly dayLabel: string;
    readonly items: readonly string[];
  }[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
