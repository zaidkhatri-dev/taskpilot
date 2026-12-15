import { generateKeyBetween } from "fractional-indexing";
import { sections } from "@repo/db/sections";
import { boards } from "@repo/db/boards";
import { eq, desc, and, inArray, ne, gt, lt } from "drizzle-orm";
import { initDb } from "@repo/db/client";
import { serverConfig } from "@/config.js";
import { MoveSectionResult } from "@app-types/section.js";
import { fail } from "@/utils/miscellaneous/miscellaneous.js";

const dbClient = initDb({
  DATABASE_URL: serverConfig.DATABASE_URL,
  DB_MAX_POOL_SIZE: serverConfig.DB_MAX_POOL_SIZE,
  DB_CONNECTION_TIMEOUT: serverConfig.DB_CONNECTION_TIMEOUT,
  DB_IDLE_TIMEOUT: serverConfig.DB_IDLE_TIMEOUT,
  DB_SSL: serverConfig.DB_SSL,
});

export const createSection = async (
  boardId: string,
  title: string,
  workspaceId: string,
) => {
  return dbClient.transaction(async (tx) => {
    const [board] = await tx
      .select({ id: boards.id })
      .from(boards)
      .where(and(eq(boards.id, boardId), eq(boards.workspaceId, workspaceId)))
      .for("no key update");

    if (!board) {
      return null;
    }

    const [last] = await tx
      .select({ position: sections.position })
      .from(sections)
      .where(eq(sections.boardId, boardId))
      .orderBy(desc(sections.position))
      .limit(1);

    const position = generateKeyBetween(last?.position ?? null, null);

    const [section] = await tx
      .insert(sections)
      .values({
        boardId,
        title,
        position,
      })
      .returning({
        id: sections.id,
        title: sections.title,
        position: sections.position,
      });

    if (!section) {
      throw new Error("Section insert returned no row");
    }

    return section;
  });
};

export const getSection = async (sectionId: string, workspaceId: string) => {
  const [section] = await dbClient
    .select({
      id: sections.id,
      title: sections.title,
      position: sections.position,
    })
    .from(sections)
    .innerJoin(boards, eq(sections.boardId, boards.id))
    .where(
      and(eq(sections.id, sectionId), eq(boards.workspaceId, workspaceId)),
    );

  return section;
};

export const updateSection = async (
  sectionId: string,
  title: string,
  workspaceId: string,
) => {
  const [section] = await dbClient
    .update(sections)
    .set({ title })
    .where(
      and(
        eq(sections.id, sectionId),
        inArray(
          sections.boardId,
          dbClient
            .select({ id: boards.id })
            .from(boards)
            .where(eq(boards.workspaceId, workspaceId)),
        ),
      ),
    )
    .returning({
      id: sections.id,
      title: sections.title,
      position: sections.position,
    });

  return section;
};

export const moveSection = async (
  sectionId: string,
  beforeSectionId: string | null,
  afterSectionId: string | null,
  workspaceId: string,
): Promise<MoveSectionResult> => {
  // 0. Input sanity (kept here so every caller is protected).
  if (beforeSectionId === sectionId || afterSectionId === sectionId) {
    return fail(400, "A section cannot be moved relative to itself");
  }
  const neighborIds = [beforeSectionId, afterSectionId].filter(
    (id): id is string => id !== null,
  );
  if (neighborIds.length === 0) {
    return fail(400, "Neighbors required");
  }

  return dbClient.transaction(async (tx) => {
    // 1. Containment: the moved section must be in this workspace.
    const [target] = await tx
      .select({ boardId: sections.boardId })
      .from(sections)
      .innerJoin(boards, eq(sections.boardId, boards.id))
      .where(
        and(eq(sections.id, sectionId), eq(boards.workspaceId, workspaceId)),
      );
    if (!target) return fail(404, "Section not found");

    // 2. Lock the board so concurrent moves/creates are serialized.
    await tx
      .select({ id: boards.id })
      .from(boards)
      .where(eq(boards.id, target.boardId))
      .for("no key update");

    // 3. Load the neighbors, restricted to the SAME board.
    const rows = await tx
      .select({ id: sections.id, position: sections.position })
      .from(sections)
      .where(
        and(
          inArray(sections.id, neighborIds),
          eq(sections.boardId, target.boardId),
        ),
      );

    const positions = new Map(rows.map((r) => [r.id, r.position]));
    if (positions.size !== new Set(neighborIds).size) {
      return fail(404, "Neighbor section not found");
    }

    const before = beforeSectionId ? positions.get(beforeSectionId)! : null;
    const after = afterSectionId ? positions.get(afterSectionId)! : null;

    // 4a. Neighbors out of order.
    if (before !== null && after !== null && before >= after) {
      return fail(409, "Board order changed, please refresh");
    }

    // 4b. Adjacency: nothing else may sit between the neighbors.
    //     before only  -> nothing after `before` (it must be last)
    //     after only   -> nothing before `after` (it must be first)
    //     both         -> nothing strictly between them
    //     The moved section itself is excluded: it may currently be in the gap.
    const [intruder] = await tx
      .select({ id: sections.id })
      .from(sections)
      .where(
        and(
          eq(sections.boardId, target.boardId),
          ne(sections.id, sectionId),
          before !== null ? gt(sections.position, before) : undefined,
          after !== null ? lt(sections.position, after) : undefined,
        ),
      )
      .limit(1);
    if (intruder) {
      return fail(409, "Board order changed, please refresh");
    }

    // 5. Write.
    const position = generateKeyBetween(before, after);
    const [updated] = await tx
      .update(sections)
      .set({ position, updatedAt: new Date().toISOString() })
      .where(
        and(eq(sections.id, sectionId), eq(sections.boardId, target.boardId)),
      )
      .returning({
        id: sections.id,
        title: sections.title,
        position: sections.position,
      });

    return !updated
      ? fail(404, "Section not found")
      : { ok: true, data: updated };
  });
};

export const deleteSection = async (sectionId: string, workspaceId: string) => {
  const [deleted] = await dbClient
    .delete(sections)
    .where(
      and(
        eq(sections.id, sectionId),
        inArray(
          sections.boardId,
          dbClient
            .select({ id: boards.id })
            .from(boards)
            .where(eq(boards.workspaceId, workspaceId)),
        ),
      ),
    )
    .returning({ id: sections.id });

  return deleted;
};
