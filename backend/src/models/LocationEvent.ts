import { Schema, Types, model, Document } from "mongoose";
import { GeoPoint } from "./Alert";

export interface ILocationEvent extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  alertId?: Types.ObjectId;
  sessionId?: Types.ObjectId;
  location: GeoPoint;
  accuracy?: number;
  speed?: number;
  heading?: number;
  recordedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const locationEventSchema = new Schema<ILocationEvent>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    alertId: { type: Schema.Types.ObjectId, ref: "Alert", index: true },
    sessionId: { type: Schema.Types.ObjectId, ref: "EmergencySession", index: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point", required: true },
      coordinates: { type: [Number], required: true }
    },
    accuracy: { type: Number, min: 0 },
    speed: { type: Number },
    heading: { type: Number, min: 0, max: 360 },
    recordedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

locationEventSchema.index({ location: "2dsphere" });
locationEventSchema.index({ userId: 1, recordedAt: -1 });
locationEventSchema.index({ alertId: 1, recordedAt: -1 });

export const LocationEvent = model<ILocationEvent>("LocationEvent", locationEventSchema);
