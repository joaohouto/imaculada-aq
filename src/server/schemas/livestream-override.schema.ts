import { z } from "zod";
import { LIVESTREAM_OVERRIDE_STATUSES } from "@/domain/enums";
import { civilDateSchema } from "./schedule.schema";
import { objectIdStringSchema } from "./user.schema";

export const cancelLivestreamSchema = z.object({
  slotId: objectIdStringSchema,
  date: civilDateSchema,
  note: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(300).optional(),
  ),
});

export type CancelLivestreamInput = z.infer<typeof cancelLivestreamSchema>;

export interface LivestreamOverrideDto {
  readonly id: string;
  readonly slotId: string;
  readonly date: string;
  readonly status: (typeof LIVESTREAM_OVERRIDE_STATUSES)[number];
  readonly note?: string;
  readonly createdBy: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
