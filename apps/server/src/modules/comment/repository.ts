import { comments } from "@repo/db/comments";
import { issues } from "@repo/db/issues";
import { sections } from "@repo/db/sections";
import { boards } from "@repo/db/boards";
import { and, eq, inArray } from "drizzle-orm";
import { initDb } from "@repo/db/client";
import { serverConfig } from "@repo/config/server";

const dbClient = initDb({
  DATABASE_URL: serverConfig.DATABASE_URL,
  DB_MAX_POOL_SIZE: serverConfig.DB_MAX_POOL_SIZE,
  DB_CONNECTION_TIMEOUT: serverConfig.DB_CONNECTION_TIMEOUT,
  DB_IDLE_TIMEOUT: serverConfig.DB_IDLE_TIMEOUT,
  DB_SSL: serverConfig.DB_SSL,
});

export const getIssueById = (issueId: string, workspaceId: string) => {
  return dbClient
    .select({ id: issues.id })
    .from(issues)
    .innerJoin(sections, eq(issues.sectionId, sections.id))
    .innerJoin(boards, eq(sections.boardId, boards.id))
    .where(and(eq(issues.id, issueId), eq(boards.workspaceId, workspaceId)));
};

export const addComment = async (
  issueId: string,
  content: string,
  commentedById: string,
) => {
  console.log("Inside addComment repository");
  const [comment] = await dbClient
    .insert(comments)
    .values({
      issueId,
      content,
      commentedById,
    })
    .returning({
      id: comments.id,
      content: comments.content,
      commentedById: comments.commentedById,
    });

  if (!comment) {
    throw new Error("Comment insert returned no row");
  }

  return comment;
};

export const getCommentById = async (
  commentId: string,
  workspaceId: string,
) => {
  const [comment] = await dbClient
    .select({
      id: comments.id,
      content: comments.content,
      commentedById: comments.commentedById,
    })
    .from(comments)
    .innerJoin(issues, eq(comments.issueId, issues.id))
    .innerJoin(sections, eq(issues.sectionId, sections.id))
    .innerJoin(boards, eq(sections.boardId, boards.id))
    .where(
      and(eq(comments.id, commentId), eq(boards.workspaceId, workspaceId)),
    );

  return comment;
};

const workspaceIssueIdsQuery = (workspaceId: string) =>
  dbClient
    .select({ id: issues.id })
    .from(issues)
    .innerJoin(sections, eq(issues.sectionId, sections.id))
    .innerJoin(boards, eq(sections.boardId, boards.id))
    .where(eq(boards.workspaceId, workspaceId));

export const updateComment = async (
  commentId: string,
  content: string,
  workspaceId: string,
) => {
  const [updated] = await dbClient
    .update(comments)
    .set({ content, updatedAt: new Date().toISOString() })
    .where(
      and(
        eq(comments.id, commentId),
        inArray(comments.issueId, workspaceIssueIdsQuery(workspaceId)),
      ),
    )
    .returning({
      id: comments.id,
      content: comments.content,
      commentedById: comments.commentedById,
    });

  return updated;
};

export const deleteComment = async (commentId: string, workspaceId: string) => {
  const [deleted] = await dbClient
    .delete(comments)
    .where(
      and(
        eq(comments.id, commentId),
        inArray(comments.issueId, workspaceIssueIdsQuery(workspaceId)),
      ),
    )
    .returning({
      id: comments.id,
    });

  return deleted;
};
