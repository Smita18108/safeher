import { z } from "zod";
import { AlertStatus, SosTriggerType } from "../models/Alert";
import { locationSchema, objectIdSchema } from "./common.validator";

export const createAlertSchema = z.object({
  body: z.object({
    message: z.string().max(500).optional(),
    triggerType: z.nativeEnum(SosTriggerType).default(SosTriggerType.Manual),
    sourcePhrase: z.string().min(2).max(120).optional(),
    location: locationSchema.optional(),
    contactIds: z.array(objectIdSchema).optional(),
    metadata: z.record(z.unknown()).optional()
  })
});

export const updateAlertStatusSchema = z.object({
  params: z.object({
    alertId: objectIdSchema
  }),
  body: z.object({
    status: z.enum([AlertStatus.Resolved, AlertStatus.Cancelled, AlertStatus.FalseAlarm]),
    location: locationSchema.optional()
  })
});

export const alertIdParamSchema = z.object({
  params: z.object({
    alertId: objectIdSchema
  })
});
