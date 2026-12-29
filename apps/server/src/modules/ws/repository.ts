import { dbClient } from "@/db-client.js";
import { boards } from "@repo/db/boards";
import { and, eq } from "drizzle-orm";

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
