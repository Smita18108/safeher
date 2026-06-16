"use client";

import * as React from "react";
import { io, Socket } from "socket.io-client";
import { tokenStorage } from "@/lib/storage";

type LiveEvent = {
  id: string;
  type: string;
  payload: unknown;
  receivedAt: string;
};

type SocketContextValue = {
  socket: Socket | null;
  isConnected: boolean;
  events: LiveEvent[];
};

const SocketContext = React.createContext<SocketContextValue | null>(null);
const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5000";

const serverEvents = [
  "server:sos:activated",
  "server:sos:deactivated",
  "server:alert:created",
  "server:alert:resolved",
  "server:alert:location",
  "server:location:update"
];

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = React.useState<Socket | null>(null);
  const [isConnected, setIsConnected] = React.useState(false);
  const [events, setEvents] = React.useState<LiveEvent[]>([]);

  React.useEffect(() => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      return;
    }

    const client = io(socketUrl, {
      auth: { token },
      transports: ["websocket", "polling"]
    });

    client.on("connect", () => setIsConnected(true));
    client.on("disconnect", () => setIsConnected(false));

    serverEvents.forEach((eventName) => {
      client.on(eventName, (payload) => {
        setEvents((current) =>
          [
            {
              id: crypto.randomUUID(),
              type: eventName,
              payload,
              receivedAt: new Date().toISOString()
            },
            ...current
          ].slice(0, 40)
        );
      });
    });

    setSocket(client);

    return () => {
      serverEvents.forEach((eventName) => client.off(eventName));
      client.disconnect();
    };
  }, []);

  return <SocketContext.Provider value={{ socket, isConnected, events }}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = React.useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used inside SocketProvider");
  }

  return context;
}
