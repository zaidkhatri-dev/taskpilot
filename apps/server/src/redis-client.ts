import { initRedis } from "@repo/redis/client";
import { serverConfig } from "./config.js";

export const redisClient: Awaited<ReturnType<typeof initRedis>> =
  await initRedis(serverConfig.REDIS_URL);
