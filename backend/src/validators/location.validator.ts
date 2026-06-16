import { z } from "zod";
import { locationSchema, objectIdSchema } from "./common.validator";

export const createLocationEventSchema = z.object({
  body: locationSchema.extend({
    alertId: objectIdSchema.optional(),
    sessionId: objectIdSchema.optional(),
    recordedAt: z.coerce.date().optional()
  })
});

export const listLocationEventsSchema = z.object({
  query: z.object({
    alertId: objectIdSchema.optional(),
    sessionId: objectIdSchema.optional(),
    limit: z.coerce.number().int().positive().max(200).default(50)
  })
});
