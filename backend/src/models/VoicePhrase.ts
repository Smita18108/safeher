import { Schema, Types, model, Document } from "mongoose";

export enum VoicePhraseAction {
  StartAlert = "start_alert",
  CancelAlert = "cancel_alert",
  NotifyContacts = "notify_contacts"
}

export interface IVoicePhrase extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  phrase: string;
  action: VoicePhraseAction;
  isEnabled: boolean;
  sensitivity: number;
  createdAt: Date;
  updatedAt: Date;
}

const voicePhraseSchema = new Schema<IVoicePhrase>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    phrase: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    action: { type: String, enum: Object.values(VoicePhraseAction), required: true },
    isEnabled: { type: Boolean, default: true },
    sensitivity: { type: Number, default: 0.8, min: 0.1, max: 1 }
  },
  { timestamps: true }
);

voicePhraseSchema.index({ userId: 1, phrase: 1 }, { unique: true });

export const VoicePhrase = model<IVoicePhrase>("VoicePhrase", voicePhraseSchema);
