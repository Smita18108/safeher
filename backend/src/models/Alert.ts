import { Schema, Types, model, Document } from "mongoose";

export enum AlertStatus {
  Active = "active",
  Resolved = "resolved",
  Cancelled = "cancelled",
  FalseAlarm = "false_alarm"
}

export enum SosTriggerType {
  Manual = "manual",
  Voice = "voice",
  Shake = "shake",
  Widget = "widget"
}

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

export interface IAlert extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  status: AlertStatus;
  triggerType: SosTriggerType;
  sourcePhrase?: string;
  message?: string;
  initialLocation?: GeoPoint;
  lastLocation?: GeoPoint;
  contactIds: Types.ObjectId[];
  triggeredAt: Date;
  resolvedAt?: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const geoPointSchema = new Schema<GeoPoint>(
  {
    type: { type: String, enum: ["Point"], default: "Point", required: true },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator(value: number[]) {
          return value.length === 2;
        },
        message: "Coordinates must contain longitude and latitude."
      }
    }
  },
  { _id: false }
);

const alertSchema = new Schema<IAlert>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: Object.values(AlertStatus), default: AlertStatus.Active, index: true },
    triggerType: { type: String, enum: Object.values(SosTriggerType), default: SosTriggerType.Manual },
    sourcePhrase: { type: String, trim: true, maxlength: 120 },
    message: { type: String, trim: true, maxlength: 500 },
    initialLocation: { type: geoPointSchema },
    lastLocation: { type: geoPointSchema },
    contactIds: [{ type: Schema.Types.ObjectId, ref: "EmergencyContact" }],
    triggeredAt: { type: Date, default: Date.now },
    resolvedAt: { type: Date },
    metadata: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

alertSchema.index({ initialLocation: "2dsphere" });
alertSchema.index({ lastLocation: "2dsphere" });
alertSchema.index({ userId: 1, status: 1, triggeredAt: -1 });
alertSchema.index({ triggerType: 1, triggeredAt: -1 });

export const Alert = model<IAlert>("Alert", alertSchema);
