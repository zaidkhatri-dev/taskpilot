import { serverConfig } from "@/config.js";
import { closeDb } from "@repo/db/client";
import { closeRedis } from "@repo/redis/client";
import { GracefulShutdownManager } from "@/shutdown.js";
import app from "./app.js";
import { wsUpgradeHandler } from "@/modules/ws/handler.js";

const shutdown = new GracefulShutdownManager({
  shutdownTimeout: serverConfig.SHUTDOWN_TIMEOUT,
  cleanupTimeout: serverConfig.CLEANUP_TIMEOUT,
});

shutdown.registerCleanup("Database", closeDb);
shutdown.registerCleanup("Redis", closeRedis);

const server = app.listen(serverConfig.PORT, "0.0.0.0", () => {
  console.info(
    `Server running in ${serverConfig.NODE_ENV} mode on port ${serverConfig.PORT}`,
  );
});

shutdown.trackConnections(server);

server.on("upgrade", wsUpgradeHandler);

process.on("SIGTERM", () => shutdown.shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown.shutdown("SIGINT"));
