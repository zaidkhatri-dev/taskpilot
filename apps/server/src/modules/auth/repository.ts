import { initRedis } from "@repo/redis/client";
import type { MagicLinkPayload } from "@/types/redis.js";
import { users } from "@repo/db/users";
import { initDb } from "@repo/db/client";
import { eq } from "drizzle-orm";
import { serverConfig } from "@repo/config/server";

// Connect before using Redis.
// Requires top-level await support in your module.
const redisClient = await initRedis(serverConfig.REDIS_URL);

export const setHValue = async (
  key: string,
  payload: MagicLinkPayload,
  expireIn: number,
) => {
  await redisClient
    .multi()
    .hSet(key, {
      token: payload.token,
      count: String(payload.count),
    })
    .expire(key, expireIn)
    .exec();
};

export const getHValue = async (key: string) => {
  return await redisClient.hGetAll(key);
};

export const getHValueByToken = async (token: string) => {
  let cursor = "0";

  do {
    const result = await redisClient.scan(cursor, {
      MATCH: "link:*",
      COUNT: 100,
    });

    cursor = result.cursor;

    for (const key of result.keys) {
      const value = await redisClient.hGetAll(key);

      if (value.token === token) {
        return {
          key,
          value: value as unknown as MagicLinkPayload,
        };
      }
    }
  } while (cursor !== "0");

  return null;
};

export const delKey = async (key: string) => {
  await redisClient.del(key);
};

const dbClient = initDb({
  DATABASE_URL: serverConfig.DATABASE_URL,
  DB_MAX_POOL_SIZE: serverConfig.DB_MAX_POOL_SIZE,
  DB_CONNECTION_TIMEOUT: serverConfig.DB_CONNECTION_TIMEOUT,
  DB_IDLE_TIMEOUT: serverConfig.DB_IDLE_TIMEOUT,
  DB_SSL: serverConfig.DB_SSL,
});

export const getUserByEmail = async (email: string) => {
  const [user] = await dbClient
    .select({
      userId: users.id,
      email: users.email,
      avatarId: users.avatarId,
      username: users.username,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(users)
    .where(eq(users.email, email));

  return user;
};

export const createUser = async (email: string) => {
  const [user] = await dbClient.insert(users).values({ email }).returning({
    userId: users.id,
    email: users.email,
  });

  if (!user) {
    throw new Error("User insert returned no row");
  }

  return user;
};
