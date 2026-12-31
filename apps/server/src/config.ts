import { z } from "zod";
import { loadConfig } from "@repo/config/load";

const num = z.coerce.number();
// Accepts JSON true/false and env strings "true"/"false".
const bool = z.union([z.boolean(), z.stringbool()]);

const settings = z.object({
  // Differ per environment: set in config/*.json
  CORS_ORIGIN: z.url(),
  EMAIL_VERIFICATION_CLIENT_BASE_URL: z.url(),
  SIGNIN_EMAIL: z.email(),
  INVITATION_EMAIL: z.email(),
  DB_SSL: bool,

  // Same everywhere unless overridden
  PORT: num.default(8000),
  APP_NAME: z.string().default("TaskPilot"),
  API_PREFIX: z.string().default("/api/v1"),
  RATE_LIMIT_PER_EMAIL: num.default(5),
  EMAIL_WORKER_MAX_RETRY: num.default(5),
  EMAIL_WORKER_ATTEMPT_DELAY: num.default(10_000),
  SHUTDOWN_TIMEOUT: num.default(30_000),
  CLEANUP_TIMEOUT: num.default(5_000),
  SESSION_LIFESPAN: num.default(10 * 24 * 60 * 60),
  AUTH_TOKEN_EXPIRY_TIME: num.default(5 * 60),
  DB_MAX_POOL_SIZE: num.default(10),
  DB_IDLE_TIMEOUT: num.default(30_000),
  DB_CONNECTION_TIMEOUT: num.default(5_000),
  WS_PING_INTERVAL: num.default(30_000),
  WS_TOKEN_EXPIRY_TIME: num.default(30),
});

const secrets = z.object({
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  SESSION_SECRET: z.string().min(32),
});

export const serverConfig = loadConfig(settings, secrets);
