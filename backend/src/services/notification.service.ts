import { Notification, NotificationChannel, NotificationStatus } from "../models/Notification";
import { emailService } from "./email.service";

interface CreateNotificationInput {
  alertId?: string;
  channel: NotificationChannel;
  recipient: string;
  subject?: string;
  body: string;
}

export const notificationService = {
  async create(userId: string, input: CreateNotificationInput) {
    const notification = await Notification.create({
      userId,
      alertId: input.alertId,
      channel: input.channel,
      recipient: input.recipient,
      subject: input.subject,
      body: input.body,
      status: NotificationStatus.Pending
    });

    if (input.channel === NotificationChannel.Email) {
      try {
        await emailService.sendEmail({
          to: input.recipient,
          subject: input.subject ?? "SafeHer notification",
          html: input.body,
          text: input.body
        });

        notification.status = NotificationStatus.Sent;
        notification.sentAt = new Date();
      } catch (error) {
        notification.status = NotificationStatus.Failed;
        notification.failureReason = error instanceof Error ? error.message : "Unknown email error";
      }

      await notification.save();
    }

    return notification;
  },

  async list(userId: string, options: { page: number; limit: number; alertId?: string }) {
    const filter = {
      userId,
      ...(options.alertId ? { alertId: options.alertId } : {})
    };
    const skip = (options.page - 1) * options.limit;

    const [items, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(options.limit),
      Notification.countDocuments(filter)
    ]);

    return {
      items,
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        pages: Math.ceil(total / options.limit)
      }
    };
  }
};
