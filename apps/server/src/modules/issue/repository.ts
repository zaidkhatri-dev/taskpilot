import { generateKeyBetween } from "fractional-indexing";
import { issues } from "@repo/db/issues";
import { sections } from "@repo/db/sections";
import { boards } from "@repo/db/boards";
import { users } from "@repo/db/users";
import { alias } from "drizzle-orm/pg-core";
import { eq, desc, and, sql, inArray } from "drizzle-orm";
import { initDb } from "@repo/db/client";
import { serverConfig } from "@repo/config/server";
import type { CreateIssueParams } from "@/types/issue.js";

const dbClient = initDb({
  DATABASE_URL: serverConfig.DATABASE_URL,
  DB_MAX_POOL_SIZE: serverConfig.DB_MAX_POOL_SIZE,
  DB_CONNECTION_TIMEOUT: serverConfig.DB_CONNECTION_TIMEOUT,
  DB_IDLE_TIMEOUT: serverConfig.DB_IDLE_TIMEOUT,
  DB_SSL: serverConfig.DB_SSL,
});

export const createIssue = async ({
  workspaceId,
  sectionId,
  title,
  deadline,
  description,
  assignedToId,
  createdById,
}: CreateIssueParams) => {
  return dbClient.transaction(async (tx) => {
    const [section] = await tx
      .select({ id: sections.id })
      .from(sections)
      .innerJoin(boards, eq(sections.boardId, boards.id))
      .where(
        and(eq(sections.id, sectionId), eq(boards.workspaceId, workspaceId)),
      )
      .for("no key update");

    if (!section) {
      return null;
    }

    const [last] = await tx
      .select({ position: issues.position })
      .from(issues)
      .where(eq(issues.sectionId, sectionId))
      .orderBy(desc(issues.position))
      .limit(1);

    const position = generateKeyBetween(last?.position ?? null, null);

    const [issue] = await tx
      .insert(issues)
      .values({
        sectionId,
        title,
        description,
        assignedToId,
        createdById,
        deadline,
        position,
      })
      .returning({
        id: issues.id,
        title: issues.title,
        description: issues.description,
        assignedToId: issues.assignedToId,
        createdById: issues.createdById,
        position: issues.position,
        deadline: issues.deadline,
      });

    if (!issue) {
      throw new Error("Issue insert returned no row");
    }

    return issue;
  });
};

export const getIssue = async (issueId: string, workspaceId: string) => {
  const assignee = alias(users, "assignee");
  const creator = alias(users, "creator");
  const [issue] = await dbClient
    .select({
      id: issues.id,
      title: issues.title,
      description: issues.description,
      position: issues.position,
      deadline: issues.deadline,
      assignedTo: {
        id: assignee.id,
        firstName: assignee.firstName,
        lastName: assignee.lastName,
        avatarId: assignee.avatarId,
      },
      createdBy: {
        id: creator.id,
        firstName: creator.firstName,
        lastName: creator.lastName,
        avatarId: creator.avatarId,
      },
    })
    .from(issues)
    .innerJoin(sections, eq(issues.sectionId, sections.id))
    .innerJoin(boards, eq(sections.boardId, boards.id))
    .leftJoin(assignee, eq(issues.assignedToId, assignee.id))
    .innerJoin(creator, eq(issues.createdById, creator.id))
    .where(and(eq(issues.id, issueId), eq(boards.workspaceId, workspaceId)));

  return issue;
};

export const getIssueById = async (issueId: string, workspaceId: string) => {
  const assignee = alias(users, "assignee");
  const creator = alias(users, "creator");
  const [issue] = await dbClient
    .select({
      id: issues.id,
      title: issues.title,
      description: issues.description,
      position: issues.position,
      deadline: issues.deadline,
      assignedToId: issues.assignedToId,
      createdById: issues.createdById,
    })
    .from(issues)
    .innerJoin(sections, eq(issues.sectionId, sections.id))
    .innerJoin(boards, eq(sections.boardId, boards.id))
    .leftJoin(assignee, eq(issues.assignedToId, assignee.id))
    .innerJoin(creator, eq(issues.createdById, creator.id))
    .where(and(eq(issues.id, issueId), eq(boards.workspaceId, workspaceId)));

  return issue;
};

export const updateIssueAssignee = async (
  issueId: string,
  expectedAssigneeId: string | null,
  assignedToId: string | null,
) => {
  const [updated] = await dbClient
    .update(issues)
    .set({ assignedToId })
    .where(
      and(
        eq(issues.id, issueId),
        sql`${issues.assignedToId} IS NOT DISTINCT FROM ${expectedAssigneeId}::uuid`,
      ),
    )
    .returning({
      id: issues.id,
      title: issues.title,
      description: issues.description,
      position: issues.position,
      deadline: issues.deadline,
      assignedToId: issues.assignedToId,
      createdById: issues.createdById,
    });

  return updated; // undefined means the card changed since it was read
};

export const updateIssue = async (
  issueId: string,
  values: {
    title?: string;
    description?: string | null;
    deadline?: string | null;
  },
) => {
  const [updated] = await dbClient
    .update(issues)
    .set(values)
    .where(eq(issues.id, issueId))
    .returning({
      id: issues.id,
      title: issues.title,
      description: issues.description,
      position: issues.position,
      deadline: issues.deadline,
      assignedToId: issues.assignedToId,
      createdById: issues.createdById,
    });

  return updated;
};

export const deleteIssue = async (issueId: string, workspaceId: string) => {
  const [deleted] = await dbClient
    .delete(issues)
    .where(
      and(
        eq(issues.id, issueId),
        inArray(
          issues.sectionId,
          dbClient
            .select({ id: sections.id })
            .from(sections)
            .innerJoin(boards, eq(sections.boardId, boards.id))
            .where(eq(boards.workspaceId, workspaceId)),
        ),
      ),
    )
    .returning({
      id: issues.id,
    });

  return deleted;
};
