import { z } from "zod";
import { NotificationChannel } from "../models/Notification";
import { objectIdSchema, paginationQuerySchema } from "./common.validator";

export const createNotificationSchema = z.object({
  body: z.object({
    alertId: objectIdSchema.optional(),
    channel: z.nativeEnum(NotificationChannel),
    recipient: z.string().min(1).max(200),
    subject: z.string().max(200).optional(),
    body: z.string().min(1).max(4000)
  })
});

export const listNotificationsSchema = z.object({
  query: paginationQuerySchema.extend({
    alertId: objectIdSchema.optional()
  })
});
