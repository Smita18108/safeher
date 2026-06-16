import { z } from "zod";
import { objectIdSchema } from "./common.validator";

const contactBodySchema = z.object({
  name: z.string().min(2).max(100).trim(),
  phone: z.string().min(7).max(30).trim(),
  email: z.string().email().toLowerCase().optional(),
  relationship: z.string().max(60).optional(),
  priority: z.number().int().min(1).max(10).optional(),
  canReceiveAlerts: z.boolean().optional()
});

export const createContactSchema = z.object({
  body: contactBodySchema
});

export const updateContactSchema = z.object({
  params: z.object({
    contactId: objectIdSchema
  }),
  body: contactBodySchema.partial()
});

export const contactIdParamSchema = z.object({
  params: z.object({
    contactId: objectIdSchema
  })
});
