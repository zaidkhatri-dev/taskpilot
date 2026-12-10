import { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";

export interface GetWorkspaceUsersOptions {
  workspaceId: string;
  allowedRoles: readonly WorkspaceMembershipRoles[];
  status: "accepted" | "pending";
  page: number;
  limit: number;
  name?: string;
}