import { and, ilike, or } from "drizzle-orm";
import { users } from "@repo/db/users";
import type {
  GetWorkspaceUsersOptions,
  WorkspaceUserRow,
} from "@app-types/workspace.js";
import { workspaceMemberships } from "@repo/db/memberships";
import { eq, inArray } from "drizzle-orm";

export const getPaginationOffset = (page: number, limit: number): number =>
  (page - 1) * limit;

export const getTotalPages = (total: number, limit: number): number =>
  Math.max(1, Math.ceil(total / limit));

export const buildUserNameFilter = (name?: string) => {
  if (!name) return undefined;

  const tokens = name.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return undefined;

  const tokenConditions = tokens.map((token) => {
    const pattern = `%${token}%`;
    return or(ilike(users.firstName, pattern), ilike(users.lastName, pattern));
  });

  return and(...tokenConditions);
};

export const buildWorkspaceUsersWhereClause = ({
  workspaceId,
  allowedRoles,
  isAccepted,
  name,
}: {
  workspaceId: string;
  allowedRoles: GetWorkspaceUsersOptions["allowedRoles"];
  isAccepted: boolean;
  name?: string;
}) =>
  and(
    eq(workspaceMemberships.workspaceId, workspaceId),
    eq(workspaceMemberships.accepted, isAccepted),
    inArray(workspaceMemberships.role, [...allowedRoles]),
    buildUserNameFilter(name),
  );

export const formatWorkspaceUser = (
  row: WorkspaceUserRow,
  isAccepted: boolean,
) => ({
  userId: row.userId,
  email: row.email,
  firstName: row.firstName,
  lastName: row.lastName,
  avatarId: row.avatarId,
  role: row.role,
  ...(isAccepted ? { joinedOn: row.updatedAt } : { invitedOn: row.createdAt }),
});
