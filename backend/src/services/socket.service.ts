import { Server } from "socket.io";

let io: Server | null = null;

export const socketService = {
  setServer(server: Server): void {
    io = server;
  },

  emitToAdmins(event: string, payload: unknown): void {
    io?.to("admin").emit(event, payload);
  },

  emitToUser(userId: string, event: string, payload: unknown): void {
    io?.to(`user:${userId}`).emit(event, payload);
  },

  emitToAlert(alertId: string, event: string, payload: unknown): void {
    io?.to(`alert:${alertId}`).emit(event, payload);
  }
};
