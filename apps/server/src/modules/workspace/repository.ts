import { dbClient } from "@/db-client.js";
import { workspaces } from "@repo/db/workspaces";
import { workspaceMemberships } from "@repo/db/memberships";
import { users } from "@repo/db/users";
import { eq, and } from "drizzle-orm";

export const getMyWorkspaces = async (userId: string) => {
  const result = await dbClient
    .select({
      id: workspaces.id,
      name: workspaces.name,
      role: workspaceMemberships.role,
    })
    .from(workspaces)
    .innerJoin(
      workspaceMemberships,
      eq(workspaceMemberships.workspaceId, workspaces.id),
    )
    .where(
      and(
        eq(workspaceMemberships.userId, userId),
        eq(workspaceMemberships.accepted, true),
      ),
    )
    .orderBy(workspaces.createdAt);

  return result;
};

export const getWorkspaceById = async (workspaceId: string) => {
  const [workspace] = await dbClient
    .select({
      id: workspaces.id,
      name: workspaces.name,
    })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId));

  return workspace;
};

export const createWorkspace = async (userId: string, name: string) => {
  const workspace = await dbClient.transaction(async (tx) => {
    const [workspace] = await tx
      .insert(workspaces)
      .values({ name })
      .returning({ id: workspaces.id, name: workspaces.name });

    if (!workspace) {
      throw new Error("Workspace insert returned no row");
    }

    await tx.insert(workspaceMemberships).values({
      userId,
      workspaceId: workspace.id,
      role: "owner",
      accepted: true,
    });

    return workspace;
  });

  return workspace;
};

export const updateWorkspace = async (workspaceId: string, name: string) => {
  const [workspace] = await dbClient
    .update(workspaces)
    .set({
      name,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(workspaces.id, workspaceId))
    .returning({ id: workspaces.id, name: workspaces.name });

  return workspace;
};

export const deleteWorkspace = async (workspaceId: string) => {
  await dbClient.delete(workspaces).where(eq(workspaces.id, workspaceId));
};

export const getUserByEmail = async (email: string) => {
  const [user] = await dbClient
    .select({
      id: users.id,
      email: users.email,
    })
    .from(users)
    .where(eq(users.email, email));

  return user;
};

export const getUserById = async (userId: string) => {
  const [user] = await dbClient
    .select({
      id: users.id,
      email: users.email,
    })
    .from(users)
    .where(eq(users.id, userId));

  return user;
};
