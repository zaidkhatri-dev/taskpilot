import { dbClient } from "@/db-client.js";
import { redisClient } from "@/redis-client.js";
import type { MagicLinkPayload } from "@app-types/redis.js";
import { users } from "@repo/db/users";
import { eq } from "drizzle-orm";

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

export const setKeyValue = async (
  key: string,
  value: string,
  expireIn: number,
) => {
  await redisClient.set(key, value, { EX: expireIn });
};

export const getDelKeyAndValue = async (key: string) => {
  return await redisClient.getDel(key);
};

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
