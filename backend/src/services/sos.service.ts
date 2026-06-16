import { StatusCodes } from "http-status-codes";
import { Types } from "mongoose";
import { Alert, AlertStatus, SosTriggerType } from "../models/Alert";
import { EmergencyContact } from "../models/EmergencyContact";
import { EmergencySession, EmergencySessionStatus } from "../models/EmergencySession";
import { LocationEvent } from "../models/LocationEvent";
import { Notification, NotificationChannel, NotificationStatus } from "../models/Notification";
import { User, UserRole } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { toGeoPoint } from "../utils/location";
import { emailService } from "./email.service";
import { socketService } from "./socket.service";

interface SosLocationInput {
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
}

interface ActivateSosInput {
  triggerType: SosTriggerType;
  sourcePhrase?: string;
  message?: string;
  location: SosLocationInput;
  contactIds?: string[];
  deviceId?: string;
  metadata?: Record<string, unknown>;
}

interface DeactivateSosInput {
  alertId?: string;
  sessionId?: string;
  reason: "resolved" | "cancelled" | "false_alarm";
  location?: SosLocationInput;
}

const statusByReason: Record<DeactivateSosInput["reason"], AlertStatus> = {
  resolved: AlertStatus.Resolved,
  cancelled: AlertStatus.Cancelled,
  false_alarm: AlertStatus.FalseAlarm
};

const sessionStatusByReason: Record<DeactivateSosInput["reason"], EmergencySessionStatus> = {
  resolved: EmergencySessionStatus.Ended,
  cancelled: EmergencySessionStatus.Cancelled,
  false_alarm: EmergencySessionStatus.Cancelled
};

const createEmailNotification = async (input: {
  userId: Types.ObjectId;
  alertId: Types.ObjectId;
  recipient: string;
  subject: string;
  body: string;
  send: () => Promise<void>;
}) => {
  const notification = await Notification.create({
    userId: input.userId,
    alertId: input.alertId,
    channel: NotificationChannel.Email,
    recipient: input.recipient,
    subject: input.subject,
    body: input.body,
    status: NotificationStatus.Pending
  });

  try {
    await input.send();
    notification.status = NotificationStatus.Sent;
    notification.sentAt = new Date();
  } catch (error) {
    notification.status = NotificationStatus.Failed;
    notification.failureReason = error instanceof Error ? error.message : "Unable to send emergency email";
  }

  await notification.save();
  return notification;
};

export const sosService = {
  async activate(userId: string, input: ActivateSosInput) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(StatusCodes.NOT_FOUND, "User not found", "USER_NOT_FOUND");
    }

    const location = toGeoPoint(input.location.latitude, input.location.longitude);
    const selectedContactIds = input.contactIds?.map((id) => new Types.ObjectId(id)) ?? [];

    const alert = await Alert.create({
      userId: user._id,
      status: AlertStatus.Active,
      triggerType: input.triggerType,
      sourcePhrase: input.sourcePhrase,
      message: input.message,
      initialLocation: location,
      lastLocation: location,
      contactIds: selectedContactIds,
      metadata: input.metadata
    });

    const session = await EmergencySession.create({
      userId: user._id,
      alertId: alert._id,
      status: EmergencySessionStatus.Active,
      triggerType: input.triggerType,
      sourcePhrase: input.sourcePhrase,
      deviceId: input.deviceId,
      metadata: input.metadata
    });

    const locationEvent = await LocationEvent.create({
      userId: user._id,
      alertId: alert._id,
      sessionId: session._id,
      location,
      accuracy: input.location.accuracy,
      speed: input.location.speed,
      heading: input.location.heading,
      recordedAt: new Date()
    });

    user.emergencyMode = true;
    await user.save();

    const contactsFilter = selectedContactIds.length
      ? { _id: { $in: selectedContactIds }, userId: user._id, canReceiveAlerts: true }
      : { userId: user._id, canReceiveAlerts: true };

    const [contacts, admins] = await Promise.all([
      EmergencyContact.find(contactsFilter),
      User.find({ role: UserRole.Admin })
    ]);

    const socketPayload = {
      alertId: alert._id.toString(),
      sessionId: session._id.toString(),
      userId: user._id.toString(),
      userName: user.name,
      triggerType: input.triggerType,
      sourcePhrase: input.sourcePhrase,
      message: input.message,
      location: locationEvent.location,
      recordedAt: locationEvent.recordedAt
    };

    socketService.emitToAdmins("server:sos:activated", socketPayload);
    socketService.emitToAlert(alert._id.toString(), "server:alert:created", socketPayload);
    socketService.emitToUser(user._id.toString(), "server:sos:activated", socketPayload);

    await Notification.create({
      userId: user._id,
      alertId: alert._id,
      channel: NotificationChannel.Socket,
      recipient: "admin",
      subject: "SOS activated",
      body: `${user.name} activated SOS via ${input.triggerType}`,
      status: NotificationStatus.Sent,
      sentAt: new Date()
    });

    const emailRecipients = [
      ...contacts.filter((contact) => contact.email).map((contact) => ({
        userId: user._id,
        email: contact.email!,
        name: contact.name
      })),
      ...admins.map((admin) => ({
        userId: admin._id,
        email: admin.email,
        name: admin.name
      }))
    ];

    const emailResults = await Promise.all(
      emailRecipients.map((recipient) =>
        createEmailNotification({
          userId: recipient.userId,
          alertId: alert._id,
          recipient: recipient.email,
          subject: `SafeHer SOS alert from ${user.name}`,
          body: `${user.name} activated SOS via ${input.triggerType}`,
          send: () =>
            emailService.sendEmergencyAlertEmail({
              to: recipient.email,
              userName: user.name,
              alertId: alert._id.toString(),
              triggerType: input.triggerType,
              message: input.message,
              latitude: input.location.latitude,
              longitude: input.location.longitude
            })
        })
      )
    );

    return {
      alert,
      session,
      locationEvent,
      notifications: {
        socketAdminNotified: true,
        emailAttempted: emailResults.length,
        emailSent: emailResults.filter((notification) => notification.status === NotificationStatus.Sent).length,
        emailFailed: emailResults.filter((notification) => notification.status === NotificationStatus.Failed).length
      }
    };
  },

  async deactivate(userId: string, input: DeactivateSosInput) {
    if (!input.alertId && !input.sessionId) {
      throw new ApiError(StatusCodes.BAD_REQUEST, "alertId or sessionId is required", "SOS_TARGET_REQUIRED");
    }

    const session = await EmergencySession.findOne({
      userId,
      status: EmergencySessionStatus.Active,
      ...(input.sessionId ? { _id: input.sessionId } : {}),
      ...(input.alertId ? { alertId: input.alertId } : {})
    });

    if (!session) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Active emergency session not found", "ACTIVE_SESSION_NOT_FOUND");
    }

    const alert = await Alert.findOne({ _id: session.alertId, userId });
    if (!alert) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Alert not found for emergency session", "ALERT_NOT_FOUND");
    }

    const location = input.location ? toGeoPoint(input.location.latitude, input.location.longitude) : undefined;
    let locationEvent = null;

    if (input.location) {
      locationEvent = await LocationEvent.create({
        userId: alert.userId,
        alertId: alert._id,
        sessionId: session._id,
        location,
        accuracy: input.location.accuracy,
        speed: input.location.speed,
        heading: input.location.heading,
        recordedAt: new Date()
      });
    }

    alert.status = statusByReason[input.reason];
    alert.resolvedAt = new Date();
    if (location) {
      alert.lastLocation = location;
    }
    await alert.save();

    session.status = sessionStatusByReason[input.reason];
    session.endedAt = new Date();
    await session.save();

    await User.updateOne({ _id: userId }, { emergencyMode: false });

    const socketPayload = {
      alertId: alert._id.toString(),
      sessionId: session._id.toString(),
      userId,
      status: alert.status,
      reason: input.reason,
      location: locationEvent?.location,
      endedAt: session.endedAt
    };

    socketService.emitToAdmins("server:sos:deactivated", socketPayload);
    socketService.emitToAlert(alert._id.toString(), "server:alert:resolved", socketPayload);
    socketService.emitToUser(userId, "server:sos:deactivated", socketPayload);

    await Notification.create({
      userId: alert.userId,
      alertId: alert._id,
      channel: NotificationChannel.Socket,
      recipient: "admin",
      subject: "SOS deactivated",
      body: `SOS ${input.reason}`,
      status: NotificationStatus.Sent,
      sentAt: new Date()
    });

    return {
      alert,
      session,
      locationEvent
    };
  }
};
