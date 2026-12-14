import { z } from "zod";
import { loadConfig } from "@repo/config/load";

const settings = z.object({
  EMAIL_RATE_LIMIT_PER_MINUTE: z.coerce.number().default(50),
  EMAIL_WORKER_CONCURRENCY: z.coerce.number().default(5),
});

const secrets = z.object({
  REDIS_URL: z.url(),
  RESEND_API_KEY: z.string().min(1),
});

export const workerConfig = loadConfig(settings, secrets);
