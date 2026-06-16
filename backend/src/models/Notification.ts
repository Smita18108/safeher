import { Schema, Types, model, Document } from "mongoose";

export enum NotificationChannel {
  Email = "email",
  Sms = "sms",
  Push = "push",
  Socket = "socket"
}

export enum NotificationStatus {
  Pending = "pending",
  Sent = "sent",
  Failed = "failed"
}

export interface INotification extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  alertId?: Types.ObjectId;
  channel: NotificationChannel;
  recipient: string;
  subject?: string;
  body: string;
  status: NotificationStatus;
  providerResponse?: Record<string, unknown>;
  failureReason?: string;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    alertId: { type: Schema.Types.ObjectId, ref: "Alert", index: true },
    channel: { type: String, enum: Object.values(NotificationChannel), required: true },
    recipient: { type: String, required: true, trim: true },
    subject: { type: String, trim: true },
    body: { type: String, required: true },
    status: { type: String, enum: Object.values(NotificationStatus), default: NotificationStatus.Pending },
    providerResponse: { type: Schema.Types.Mixed },
    failureReason: { type: String },
    sentAt: { type: Date }
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ status: 1, createdAt: -1 });

export const Notification = model<INotification>("Notification", notificationSchema);
