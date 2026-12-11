import { generateKeyBetween } from "fractional-indexing";
import { issues } from "@repo/db/issues";
import { sections } from "@repo/db/sections";
import { boards } from "@repo/db/boards";
import { users } from "@repo/db/users";
import { comments } from "@repo/db/comments";
import { alias } from "drizzle-orm/pg-core";
import {
  eq,
  desc,
  and,
  sql,
  inArray,
  ne,
  gt,
  lt,
  count,
  type SQL,
} from "drizzle-orm";
import { initDb } from "@repo/db/client";
import { serverConfig } from "@repo/config/server";
import type { CreateIssueParams, MoveIssueResult } from "@/types/issue.js";
import { fail } from "@/utils/miscellaneous.js";
import { getPaginationOffset, getTotalPages } from "@/utils/pagination.js";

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

export const moveIssue = async (
  issueId: string,
  workspaceId: string,
  sectionId: string,
  beforeIssueId: string | null,
  afterIssueId: string | null,
): Promise<MoveIssueResult> => {
  // 0. Input sanity (kept here so every caller is protected).
  if (beforeIssueId === issueId || afterIssueId === issueId) {
    return fail(400, "An issue cannot be moved relative to itself");
  }
  const neighborIds = [beforeIssueId, afterIssueId].filter(
    (id): id is string => id !== null,
  );

  return dbClient.transaction(async (tx) => {
    // 1. Containment: the moved issue must be in this workspace.
    const [target] = await tx
      .select({ id: issues.id })
      .from(issues)
      .innerJoin(sections, eq(issues.sectionId, sections.id))
      .innerJoin(boards, eq(sections.boardId, boards.id))
      .where(and(eq(issues.id, issueId), eq(boards.workspaceId, workspaceId)));
    if (!target) return fail(404, "Issue not found");

    // 2. Containment & lock: target section must be in this workspace; lock it so concurrent moves/creates are serialized.
    const [targetSection] = await tx
      .select({ id: sections.id })
      .from(sections)
      .innerJoin(boards, eq(sections.boardId, boards.id))
      .where(
        and(eq(sections.id, sectionId), eq(boards.workspaceId, workspaceId)),
      )
      .for("no key update");
    if (!targetSection) return fail(404, "Section not found");

    // 3. Load the neighbors, restricted to the target section.
    const positions = new Map<string, string>();
    if (neighborIds.length > 0) {
      const rows = await tx
        .select({ id: issues.id, position: issues.position })
        .from(issues)
        .where(
          and(inArray(issues.id, neighborIds), eq(issues.sectionId, sectionId)),
        );

      for (const r of rows) {
        positions.set(r.id, r.position);
      }
      if (positions.size !== new Set(neighborIds).size) {
        return fail(404, "Neighbor issue not found");
      }
    }

    const before = beforeIssueId ? positions.get(beforeIssueId)! : null;
    const after = afterIssueId ? positions.get(afterIssueId)! : null;

    // 4a. Neighbors out of order.
    if (before !== null && after !== null && before >= after) {
      return fail(409, "Section order changed, please refresh");
    }

    // 4b. Adjacency: nothing else may sit between the neighbors.
    //     before only  -> nothing after `before` (it must be last)
    //     after only   -> nothing before `after` (it must be first)
    //     both         -> nothing strictly between them
    //     The moved issue itself is excluded: it may currently be in the gap.
    const [intruder] = await tx
      .select({ id: issues.id })
      .from(issues)
      .where(
        and(
          eq(issues.sectionId, sectionId),
          ne(issues.id, issueId),
          before !== null ? gt(issues.position, before) : undefined,
          after !== null ? lt(issues.position, after) : undefined,
        ),
      )
      .limit(1);
    if (intruder) {
      return fail(409, "Section order changed, please refresh");
    }

    // 5. Write.
    const position = generateKeyBetween(before, after);
    const [updated] = await tx
      .update(issues)
      .set({ sectionId, position, updatedAt: new Date().toISOString() })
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

    if (!updated) return fail(404, "Issue not found");
    return { ok: true, data: updated };
  });
};

const buildIssueCommentsWhereClause = (issueId: string, workspaceId: string) =>
  and(
    eq(comments.issueId, issueId),
    inArray(
      comments.issueId,
      dbClient
        .select({ id: issues.id })
        .from(issues)
        .innerJoin(sections, eq(issues.sectionId, sections.id))
        .innerJoin(boards, eq(sections.boardId, boards.id))
        .where(eq(boards.workspaceId, workspaceId)),
    ),
  );

const countIssueComments = async (whereClause: SQL | undefined) => {
  const [result] = await dbClient
    .select({ total: count() })
    .from(comments)
    .where(whereClause);

  return result?.total ?? 0;
};

const fetchIssueComments = ({
  whereClause,
  page,
  limit,
}: {
  whereClause: SQL | undefined;
  page: number;
  limit: number;
}) =>
  dbClient
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      commentedBy: {
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        avatarId: users.avatarId,
      },
    })
    .from(comments)
    .innerJoin(users, eq(comments.commentedById, users.id))
    .where(whereClause)
    .orderBy(desc(comments.createdAt), desc(comments.id))
    .limit(limit)
    .offset(getPaginationOffset(page, limit));

export const getIssueComments = async (
  page: number,
  limit: number,
  issueId: string,
  workspaceId: string,
) => {
  const whereClause = buildIssueCommentsWhereClause(issueId, workspaceId);

  const [total, result] = await Promise.all([
    countIssueComments(whereClause),
    fetchIssueComments({ whereClause, page, limit }),
  ]);

  return {
    comments: result,
    page,
    totalPages: getTotalPages(total, limit),
  };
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
