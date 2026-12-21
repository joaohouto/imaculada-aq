import { z } from "zod";
import { CLERGY_ROLES } from "@/domain/enums";
import { civilDateSchema } from "./schedule.schema";
import { objectIdStringSchema } from "./user.schema";

const optionalTrimmed = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(max).optional(),
  );

export const createClergySchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do membro do clero.").max(140),
  congregation: optionalTrimmed(40),
  photoPublicId: optionalTrimmed(500),
  bio: optionalTrimmed(20000),
});

export type CreateClergyInput = z.infer<typeof createClergySchema>;

export interface ClergyDto {
  readonly id: string;
  readonly name: string;
  readonly congregation?: string;
  readonly photoPublicId?: string;
  readonly bio?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export const createClergyAssignmentSchema = z
  .object({
    clergyId: objectIdStringSchema,
    role: z.enum(CLERGY_ROLES),
    startDate: civilDateSchema,
    endDate: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      civilDateSchema.optional(),
    ),
    communityId: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      objectIdStringSchema.optional(),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message:
          "A data de término deve ser igual ou posterior à data inicial.",
      });
    }
  });

export type CreateClergyAssignmentInput = z.infer<
  typeof createClergyAssignmentSchema
>;

export interface ClergyAssignmentDto {
  readonly id: string;
  readonly clergyId: string;
  readonly role: (typeof CLERGY_ROLES)[number];
  readonly startDate: string;
  readonly endDate?: string;
  readonly communityId?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
