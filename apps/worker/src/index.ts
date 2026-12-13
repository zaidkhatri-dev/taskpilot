import { emailWorker } from "./worker.js";

console.info("[worker] Starting email worker...");

const shutdown = async (signal: string) => {
  console.info(`\n[worker] Received ${signal}. Closing worker gracefully...`);
  await emailWorker.close();
  console.info("[worker] Worker closed. Exiting.");
  process.exit(0);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
