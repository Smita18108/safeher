import { Socket } from "socket.io";
import { AuthContext } from "./auth";

export interface AuthenticatedSocket extends Socket {
  user?: AuthContext;
}

export interface LocationPayload {
  alertId?: string;
  sessionId?: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
}
