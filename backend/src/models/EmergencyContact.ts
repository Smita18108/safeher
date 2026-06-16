import { Schema, Types, model, Document } from "mongoose";

export interface IEmergencyContact extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  phone: string;
  email?: string;
  relationship?: string;
  priority: number;
  canReceiveAlerts: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const emergencyContactSchema = new Schema<IEmergencyContact>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, lowercase: true, trim: true },
    relationship: { type: String, trim: true, maxlength: 60 },
    priority: { type: Number, default: 1, min: 1, max: 10 },
    canReceiveAlerts: { type: Boolean, default: true }
  },
  { timestamps: true }
);

emergencyContactSchema.index({ userId: 1, priority: 1 });

export const EmergencyContact = model<IEmergencyContact>("EmergencyContact", emergencyContactSchema);
