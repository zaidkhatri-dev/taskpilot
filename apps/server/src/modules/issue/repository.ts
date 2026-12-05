import { generateKeyBetween } from "fractional-indexing";
import { issues } from "@repo/db/issues";
import { sections } from "@repo/db/sections";
import { boards } from "@repo/db/boards";
import { eq, desc, and } from "drizzle-orm";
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
        position: issues.position,
        deadline: issues.deadline,
      });

    if (!issue) {
      throw new Error("Issue insert returned no row");
    }

    return issue;
  });
};
