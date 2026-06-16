import { LocationEvent } from "../models/LocationEvent";
import { Alert } from "../models/Alert";
import { toGeoPoint } from "../utils/location";

interface LocationEventInput {
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
  alertId?: string;
  sessionId?: string;
  recordedAt?: Date;
}

export const locationService = {
  async create(userId: string, input: LocationEventInput) {
    const location = toGeoPoint(input.latitude, input.longitude);

    const event = await LocationEvent.create({
      userId,
      alertId: input.alertId,
      sessionId: input.sessionId,
      location,
      accuracy: input.accuracy,
      speed: input.speed,
      heading: input.heading,
      recordedAt: input.recordedAt
    });

    if (input.alertId) {
      await Alert.updateOne({ _id: input.alertId, userId }, { lastLocation: location });
    }

    return event;
  },

  async list(userId: string, options: { alertId?: string; sessionId?: string; limit: number }) {
    return LocationEvent.find({
      userId,
      ...(options.alertId ? { alertId: options.alertId } : {}),
      ...(options.sessionId ? { sessionId: options.sessionId } : {})
    })
      .sort({ recordedAt: -1 })
      .limit(options.limit);
  }
};
