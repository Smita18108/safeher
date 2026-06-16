import http from "http";
import { app } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";
import { createSocketServer } from "./sockets";

const server = http.createServer(app);
const io = createSocketServer(server);

const startServer = async (): Promise<void> => {
  await connectDatabase();

  server.listen(env.PORT, () => {
    console.log(`SafeHer API listening on port ${env.PORT}`);
  });
};

const shutdown = async (signal: string): Promise<void> => {
  console.log(`${signal} received. Shutting down SafeHer API.`);

  io.close();
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  void shutdown("unhandledRejection");
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  void shutdown("uncaughtException");
});

void startServer();
