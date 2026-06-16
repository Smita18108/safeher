import { apiRequest } from "@/lib/api-client";
import { Alert, LocationEvent, SosActivationResult, SosTriggerType } from "@/types/domain";

export type SosLocation = {
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
};

export const sosService = {
  activate(input: {
    triggerType: SosTriggerType;
    sourcePhrase?: string;
    message?: string;
    location: SosLocation;
    contactIds?: string[];
    deviceId?: string;
  }) {
    return apiRequest<SosActivationResult>("/sos/activate", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  deactivate(input: {
    alertId?: string;
    sessionId?: string;
    reason?: "resolved" | "cancelled" | "false_alarm";
    location?: SosLocation;
  }) {
    return apiRequest<SosActivationResult>("/sos/deactivate", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  alerts() {
    return apiRequest<Alert[]>("/alerts");
  },

  locations(params: { alertId?: string; sessionId?: string; limit?: number } = {}) {
    const query = new URLSearchParams();
    if (params.alertId) query.set("alertId", params.alertId);
    if (params.sessionId) query.set("sessionId", params.sessionId);
    query.set("limit", String(params.limit ?? 50));
    return apiRequest<LocationEvent[]>(`/locations?${query.toString()}`);
  }
};
