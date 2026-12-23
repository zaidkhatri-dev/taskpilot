import { users } from "@repo/db/users";
import { dbClient } from "@/db-client.js";
import { eq, and, isNull } from "drizzle-orm";

import type { AvatarId } from "@repo/shared/contracts/user/avatar";

export const getUserById = async (userId: string) => {
  const [user] = await dbClient
    .select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      username: users.username,
      avatarId: users.avatarId,
    })
    .from(users)
    .where(eq(users.id, userId));
  return user;
};

export const getUserByUsername = async (username: string) => {
  const [user] = await dbClient
    .select({
      id: users.id,
      username: users.username,
    })
    .from(users)
    .where(eq(users.username, username));
  return user;
};

export const onboardUser = async (
  userId: string,
  username: string,
  avatarId: AvatarId,
  firstName: string,
  lastName: string,
) => {
  const [user] = await dbClient
    .update(users)
    .set({
      username,
      avatarId,
      firstName,
      lastName,
      updatedAt: new Date().toISOString(),
    })
    .where(
      and(
        eq(users.id, userId),
        isNull(users.username),
        isNull(users.avatarId),
        isNull(users.firstName),
        isNull(users.lastName),
      ),
    )
    .returning({
      userId: users.id,
      email: users.email,
    });

  return user;
};

export const updateUser = async (
  userId: string,
  username?: string,
  avatarId?: AvatarId,
  firstName?: string,
  lastName?: string,
) => {
  const [user] = await dbClient
    .update(users)
    .set({
      username,
      avatarId,
      firstName,
      lastName,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(users.id, userId))
    .returning({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      username: users.username,
      email: users.email,
      avatarId: users.avatarId,
    });

  return user;
};
