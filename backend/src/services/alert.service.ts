import { StatusCodes } from "http-status-codes";
import { Alert, AlertStatus, SosTriggerType } from "../models/Alert";
import { EmergencySession, EmergencySessionStatus } from "../models/EmergencySession";
import { ApiError } from "../utils/ApiError";
import { toGeoPoint } from "../utils/location";

interface CreateAlertInput {
  message?: string;
  triggerType?: SosTriggerType;
  sourcePhrase?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  contactIds?: string[];
  metadata?: Record<string, unknown>;
}

export const alertService = {
  async list(userId: string) {
    return Alert.find({ userId }).sort({ triggeredAt: -1 }).limit(100);
  },

  async create(userId: string, input: CreateAlertInput) {
    const geoPoint = input.location ? toGeoPoint(input.location.latitude, input.location.longitude) : undefined;

    const alert = await Alert.create({
      userId,
      message: input.message,
      triggerType: input.triggerType ?? SosTriggerType.Manual,
      sourcePhrase: input.sourcePhrase,
      initialLocation: geoPoint,
      lastLocation: geoPoint,
      contactIds: input.contactIds ?? [],
      metadata: input.metadata
    });

    const session = await EmergencySession.create({
      userId,
      alertId: alert._id,
      status: EmergencySessionStatus.Active,
      triggerType: input.triggerType ?? SosTriggerType.Manual,
      sourcePhrase: input.sourcePhrase
    });

    return { alert, session };
  },

  async getById(userId: string, alertId: string) {
    const alert = await Alert.findOne({ _id: alertId, userId });
    if (!alert) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Alert not found", "ALERT_NOT_FOUND");
    }

    return alert;
  },

  async updateStatus(
    userId: string,
    alertId: string,
    status: AlertStatus.Resolved | AlertStatus.Cancelled | AlertStatus.FalseAlarm,
    location?: { latitude: number; longitude: number }
  ) {
    const alert = await Alert.findOne({ _id: alertId, userId });
    if (!alert) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Alert not found", "ALERT_NOT_FOUND");
    }

    alert.status = status;
    alert.resolvedAt = new Date();
    if (location) {
      alert.lastLocation = toGeoPoint(location.latitude, location.longitude);
    }

    await alert.save();
    await EmergencySession.updateMany(
      { alertId: alert._id, status: EmergencySessionStatus.Active },
      {
        status: status === AlertStatus.Cancelled ? EmergencySessionStatus.Cancelled : EmergencySessionStatus.Ended,
        endedAt: new Date()
      }
    );

    return alert;
  }
};
