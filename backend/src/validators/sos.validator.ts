import { z } from "zod";
import { SosTriggerType } from "../models/Alert";
import { locationSchema, objectIdSchema } from "./common.validator";

export const activateSosSchema = z.object({
  body: z.object({
    triggerType: z.nativeEnum(SosTriggerType).default(SosTriggerType.Manual),
    sourcePhrase: z.string().min(2).max(120).optional(),
    message: z.string().max(500).optional(),
    location: locationSchema,
    contactIds: z.array(objectIdSchema).optional(),
    deviceId: z.string().max(120).optional(),
    metadata: z.record(z.unknown()).optional()
  })
});

export const deactivateSosSchema = z.object({
  body: z.object({
    alertId: objectIdSchema.optional(),
    sessionId: objectIdSchema.optional(),
    reason: z.enum(["resolved", "cancelled", "false_alarm"]).default("resolved"),
    location: locationSchema.optional()
  })
});
