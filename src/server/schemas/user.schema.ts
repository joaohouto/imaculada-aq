import { z } from "zod";
import { USER_ROLES, USER_STATUSES } from "@/domain/enums";

export const objectIdStringSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Identificador inválido.");

export const normalizedEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Informe um e-mail válido.");

export const createUserSchema = z.object({
  email: normalizedEmailSchema,
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres.")
    .max(120, "O nome é muito longo."),
  role: z.enum(USER_ROLES),
  pastoralIds: z.array(objectIdStringSchema).default([]),
  status: z.enum(USER_STATUSES).default("invited"),
  googleSub: z.string().trim().min(1).optional(),
  avatarUrl: z.string().trim().url().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres.")
    .max(120, "O nome é muito longo.")
    .optional(),
  role: z.enum(USER_ROLES).optional(),
  pastoralIds: z.array(objectIdStringSchema).optional(),
  status: z.enum(USER_STATUSES).optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const userDtoSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: z.enum(USER_ROLES),
  pastoralIds: z.array(z.string()),
  status: z.enum(USER_STATUSES),
  googleSub: z.string().optional(),
  avatarUrl: z.string().optional(),
  lastLoginAt: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type UserDto = z.infer<typeof userDtoSchema>;
