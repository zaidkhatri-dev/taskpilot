import { initDb } from "@repo/db/client";
import { serverConfig } from "@repo/config/server";
import { boards } from "@repo/db/boards";
import { and, eq, asc } from "drizzle-orm";
import { sections } from "@repo/db/sections";
import { issues } from "@repo/db/issues";
import { users } from "@repo/db/users";
import type { Board } from "@repo/shared/contracts/response/board";

const dbClient = initDb({
  DATABASE_URL: serverConfig.DATABASE_URL,
  DB_MAX_POOL_SIZE: serverConfig.DB_MAX_POOL_SIZE,
  DB_CONNECTION_TIMEOUT: serverConfig.DB_CONNECTION_TIMEOUT,
  DB_IDLE_TIMEOUT: serverConfig.DB_IDLE_TIMEOUT,
  DB_SSL: serverConfig.DB_SSL,
});

export const getBoards = async (workspaceId: string) => {
  const result = await dbClient
    .select({
      id: boards.id,
      name: boards.name,
      description: boards.description,
    })
    .from(boards)
    .where(eq(boards.workspaceId, workspaceId))
    .orderBy(boards.createdAt);

  return result;
};

export const createBoard = async (
  workspaceId: string,
  name: string,
  description: string | null,
) => {
  const [result] = await dbClient
    .insert(boards)
    .values({
      workspaceId,
      name,
      description,
    })
    .returning({
      id: boards.id,
      name: boards.name,
      description: boards.description,
    });

  if (!result) {
    throw new Error("Board insert returned no row");
  }

  return result;
};

export const getBoard = async (boardId: string, workspaceId: string) => {
  const [board] = await dbClient
    .select({
      id: boards.id,
      name: boards.name,
      description: boards.description,
    })
    .from(boards)
    .where(and(eq(boards.id, boardId), eq(boards.workspaceId, workspaceId)));
  return board;
};

export const getBoardWithSectionsAndIssues = async (
  boardId: string,
  workspaceId: string,
) => {
  return dbClient.transaction(
    async (tx) => {
      const [board] = await tx
        .select({ id: boards.id, name: boards.name })
        .from(boards)
        .where(
          and(eq(boards.id, boardId), eq(boards.workspaceId, workspaceId)),
        );

      if (!board) return null;

      const boardSections = await tx
        .select({ id: sections.id, title: sections.title })
        .from(sections)
        .where(eq(sections.boardId, boardId))
        .orderBy(asc(sections.position));

      const boardIssues = await tx
        .select({
          id: issues.id,
          title: issues.title,
          deadline: issues.deadline,
          sectionId: issues.sectionId,
          assignedTo: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            avatarId: users.avatarId,
          },
          createdById: issues.createdById,
        })
        .from(issues)
        .innerJoin(sections, eq(issues.sectionId, sections.id))
        .leftJoin(users, eq(issues.assignedToId, users.id))
        .where(eq(sections.boardId, boardId))
        .orderBy(asc(issues.position));

      return {
        board,
        sections: boardSections,
        issues: boardIssues,
      };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
};

export const updateBoard = async (
  boardId: string,
  workspaceId: string,
  values: { name?: string; description?: string | null },
) => {
  const [board] = await dbClient
    .update(boards)
    .set({ ...values, updatedAt: new Date().toISOString() })
    .where(and(eq(boards.id, boardId), eq(boards.workspaceId, workspaceId)))
    .returning({
      id: boards.id,
      name: boards.name,
      description: boards.description,
    });
  return board;
};

export const deleteBoard = async (boardId: string, workspaceId: string) => {
  const [board] = await dbClient
    .delete(boards)
    .where(and(eq(boards.id, boardId), eq(boards.workspaceId, workspaceId)))
    .returning({ id: boards.id });
  return board;
};
