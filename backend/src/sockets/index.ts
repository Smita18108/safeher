import { Server } from "socket.io";
import { corsOptions } from "../config/cors";
import { SosTriggerType } from "../models/Alert";
import { locationService } from "../services/location.service";
import { sosService } from "../services/sos.service";
import { socketService } from "../services/socket.service";
import { AuthenticatedSocket, LocationPayload } from "../types/socket";
import { verifyAccessToken } from "../utils/jwt";

export const createSocketServer = (httpServer: import("http").Server): Server => {
  const io = new Server(httpServer, {
    cors: corsOptions
  });

  socketService.setServer(io);

  io.use((socket: AuthenticatedSocket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, "");

      if (!token) {
        next(new Error("Socket authentication token is required"));
        return;
      }

      const payload = verifyAccessToken(token);
      socket.user = {
        id: payload.sub,
        role: payload.role,
        email: payload.email
      };
      next();
    } catch {
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", (socket: AuthenticatedSocket) => {
    if (!socket.user) {
      socket.disconnect(true);
      return;
    }

    socket.join(`user:${socket.user.id}`);
    if (socket.user.role === "admin") {
      socket.join("admin");
    }

    socket.on("client:alert:join", (alertId: string) => {
      socket.join(`alert:${alertId}`);
    });

    socket.on("client:alert:leave", (alertId: string) => {
      socket.leave(`alert:${alertId}`);
    });

    socket.on("client:location:update", async (payload: LocationPayload, acknowledge?: (response: unknown) => void) => {
      try {
        const event = await locationService.create(socket.user!.id, payload);

        if (payload.alertId) {
          io.to(`alert:${payload.alertId}`).emit("server:alert:location", {
            alertId: payload.alertId,
            userId: socket.user!.id,
            location: event.location,
            recordedAt: event.recordedAt
          });
        }

        io.to("admin").emit("server:location:update", {
          userId: socket.user!.id,
          location: event.location,
          recordedAt: event.recordedAt
        });

        acknowledge?.({ success: true, eventId: event._id.toString() });
      } catch (error) {
        acknowledge?.({
          success: false,
          message: error instanceof Error ? error.message : "Unable to record location"
        });
      }
    });

    socket.on("client:alert:start", (payload: { alertId: string }) => {
      socket.join(`alert:${payload.alertId}`);
      io.to("admin").emit("server:alert:created", {
        alertId: payload.alertId,
        userId: socket.user!.id
      });
    });

    socket.on(
      "client:sos:activate",
      async (
        payload: {
          triggerType: SosTriggerType;
          sourcePhrase?: string;
          message?: string;
          location: {
            latitude: number;
            longitude: number;
            accuracy?: number;
            speed?: number;
            heading?: number;
          };
          contactIds?: string[];
          deviceId?: string;
          metadata?: Record<string, unknown>;
        },
        acknowledge?: (response: unknown) => void
      ) => {
        try {
          const result = await sosService.activate(socket.user!.id, payload);
          socket.join(`alert:${result.alert._id.toString()}`);
          acknowledge?.({
            success: true,
            alertId: result.alert._id.toString(),
            sessionId: result.session._id.toString()
          });
        } catch (error) {
          acknowledge?.({
            success: false,
            message: error instanceof Error ? error.message : "Unable to activate SOS"
          });
        }
      }
    );

    socket.on(
      "client:sos:deactivate",
      async (
        payload: {
          alertId?: string;
          sessionId?: string;
          reason?: "resolved" | "cancelled" | "false_alarm";
          location?: {
            latitude: number;
            longitude: number;
            accuracy?: number;
            speed?: number;
            heading?: number;
          };
        },
        acknowledge?: (response: unknown) => void
      ) => {
        try {
          const result = await sosService.deactivate(socket.user!.id, {
            ...payload,
            reason: payload.reason ?? "resolved"
          });
          acknowledge?.({
            success: true,
            alertId: result.alert._id.toString(),
            sessionId: result.session._id.toString()
          });
        } catch (error) {
          acknowledge?.({
            success: false,
            message: error instanceof Error ? error.message : "Unable to deactivate SOS"
          });
        }
      }
    );

    socket.on("client:alert:resolve", (payload: { alertId: string }) => {
      io.to(`alert:${payload.alertId}`).emit("server:alert:resolved", {
        alertId: payload.alertId,
        userId: socket.user!.id
      });
    });

    socket.on("disconnect", () => {
      io.to("admin").emit("server:user:disconnected", {
        userId: socket.user!.id,
        socketId: socket.id
      });
    });
  });

  return io;
};
