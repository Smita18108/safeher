import { Schema, Types, model, Document } from "mongoose";
import { SosTriggerType } from "./Alert";

export enum EmergencySessionStatus {
  Active = "active",
  Ended = "ended",
  Cancelled = "cancelled"
}

export interface IEmergencySession extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  alertId?: Types.ObjectId;
  status: EmergencySessionStatus;
  triggerType: SosTriggerType;
  sourcePhrase?: string;
  startedAt: Date;
  endedAt?: Date;
  socketId?: string;
  deviceId?: string;
  guardianIds: Types.ObjectId[];
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const emergencySessionSchema = new Schema<IEmergencySession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    alertId: { type: Schema.Types.ObjectId, ref: "Alert", index: true },
    status: {
      type: String,
      enum: Object.values(EmergencySessionStatus),
      default: EmergencySessionStatus.Active,
      index: true
    },
    triggerType: { type: String, enum: Object.values(SosTriggerType), default: SosTriggerType.Manual },
    sourcePhrase: { type: String, trim: true, maxlength: 120 },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
    socketId: { type: String, trim: true },
    deviceId: { type: String, trim: true },
    guardianIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    metadata: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

emergencySessionSchema.index({ userId: 1, status: 1, startedAt: -1 });
emergencySessionSchema.index({ triggerType: 1, startedAt: -1 });

export const EmergencySession = model<IEmergencySession>("EmergencySession", emergencySessionSchema);
