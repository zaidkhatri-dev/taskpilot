import type { WorkspaceMembershipRoles } from "../contracts/permissions/roles.js";
import { WORKSPACE_MEMBERSHIP_ROLES } from "../contracts/permissions/roles.js";

const PRIVILEGED_ROLES: ReadonlySet<WorkspaceMembershipRoles> = new Set([
  WORKSPACE_MEMBERSHIP_ROLES[0], // admin
  WORKSPACE_MEMBERSHIP_ROLES[2], // owner
]);

export const canUpdateComment = (
  commentedById: string | null,
  userId: string,
) => {
  return commentedById !== null && commentedById === userId;
};

export const canDeleteComment = (
  commentedById: string | null,
  userId: string,
  role: WorkspaceMembershipRoles,
) => {
  if (PRIVILEGED_ROLES.has(role)) return true;
  return commentedById !== null && commentedById === userId;
};
