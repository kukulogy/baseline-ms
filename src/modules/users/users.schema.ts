import { Role } from "@prisma/client";
import { z } from "zod";

export const createUserSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    role: z.nativeEnum(Role).optional()
  }),
  params: z.object({}).default({}),
  query: z.object({}).default({})
});

export const updateSelfSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional()
  }).refine((value) => value.firstName || value.lastName, {
    message: "At least one field must be provided."
  }),
  params: z.object({}).default({}),
  query: z.object({}).default({})
});

export const deleteUserSchema = z.object({
  body: z.object({}).default({}),
  params: z.object({
    id: z.string().uuid()
  }),
  query: z.object({}).default({})
});
