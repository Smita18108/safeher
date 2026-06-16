export type UserRole = "user" | "admin";
export type AlertStatus = "active" | "resolved" | "cancelled" | "false_alarm";
export type SosTriggerType = "manual" | "voice" | "shake" | "widget";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  authProvider?: string;
  isEmailVerified?: boolean;
  emergencyMode?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: User;
  tokens: AuthTokens;
}

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

export interface EmergencyContact {
  _id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  relationship?: string;
  priority: number;
  canReceiveAlerts: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Alert {
  _id: string;
  userId: string;
  status: AlertStatus;
  triggerType?: SosTriggerType;
  sourcePhrase?: string;
  message?: string;
  initialLocation?: GeoPoint;
  lastLocation?: GeoPoint;
  contactIds?: string[];
  triggeredAt?: string;
  resolvedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmergencySession {
  _id: string;
  userId: string;
  alertId?: string;
  status: "active" | "ended" | "cancelled";
  triggerType?: SosTriggerType;
  sourcePhrase?: string;
  startedAt?: string;
  endedAt?: string;
  deviceId?: string;
}

export interface LocationEvent {
  _id: string;
  userId: string;
  alertId?: string;
  sessionId?: string;
  location: GeoPoint;
  accuracy?: number;
  speed?: number;
  heading?: number;
  recordedAt?: string;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  alertId?: string;
  channel: "email" | "sms" | "push" | "socket";
  recipient: string;
  subject?: string;
  body: string;
  status: "pending" | "sent" | "failed";
  createdAt?: string;
}

export interface VoicePhrase {
  _id: string;
  phrase: string;
  action: "start_alert" | "cancel_alert" | "notify_contacts";
  isEnabled: boolean;
  sensitivity: number;
}

export interface SosActivationResult {
  alert: Alert;
  session: EmergencySession;
  locationEvent: LocationEvent;
  notifications?: {
    socketAdminNotified: boolean;
    emailAttempted: number;
    emailSent: number;
    emailFailed: number;
  };
}
