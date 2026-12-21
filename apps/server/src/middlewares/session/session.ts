import { serverConfig } from "@/config.js";
import { redisClient } from "@/redis-client.js";
import { RedisStore } from "connect-redis";
import { getSessionKey } from "@/utils/redis/redis.js";
import { RequestHandler } from "express";
import session from "express-session";

const redisStore = new RedisStore({
  client: redisClient,
  prefix: getSessionKey(""),
  ttl: serverConfig.SESSION_LIFESPAN,
});

export const sessionCookieOptions = {
  secure: serverConfig.NODE_ENV === "production",
  httpOnly: true,
  sameSite: serverConfig.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
} as const;

export const sessionHandler: RequestHandler = session({
  name: "connect.sid",
  store: redisStore,
  secret: serverConfig.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    ...sessionCookieOptions,
    maxAge: serverConfig.SESSION_LIFESPAN * 1000,
  },
  rolling: false,
});
