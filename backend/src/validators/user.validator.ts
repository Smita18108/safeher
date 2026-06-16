import { z } from "zod";
import { objectIdSchema, paginationQuerySchema } from "./common.validator";

export const updateMeSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).trim().optional(),
    phone: z.string().min(7).max(30).optional()
  })
});

export const userIdParamSchema = z.object({
  params: z.object({
    userId: objectIdSchema
  })
});

export const listUsersSchema = z.object({
  query: paginationQuerySchema.extend({
    search: z.string().max(100).optional(),
    role: z.enum(["user", "admin"]).optional()
  })
});
