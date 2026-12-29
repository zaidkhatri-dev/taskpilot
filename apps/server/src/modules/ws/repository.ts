import { dbClient } from "@/db-client.js";
import { boards } from "@repo/db/boards";
import { users } from "@repo/db/users";
import { and, eq, inArray } from "drizzle-orm";

export const getBoardInWorkspace = async (
  workspaceId: string,
  boardId: string,
) => {
  const [result] = await dbClient
    .select({ id: boards.id, workspaceId: boards.workspaceId })
    .from(boards)
    .where(and(eq(boards.id, boardId), eq(boards.workspaceId, workspaceId)))
    .limit(1);

  return result;
};

export const getUserProfiles = async (userIds: string[]) => {
  const result = await dbClient
    .select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      avatarId: users.avatarId,
    })
    .from(users)
    .where(inArray(users.id, userIds));

  return result;
};
