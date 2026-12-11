import { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";
import type { AvatarId } from "@repo/shared/contracts/user/avatar";

export interface GetWorkspaceUsersOptions {
  workspaceId: string;
  allowedRoles: readonly WorkspaceMembershipRoles[];
  status: "accepted" | "pending";
  page: number;
  limit: number;
  name?: string;
}

export interface WorkspaceUserRow {
  userId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  avatarId: AvatarId | null;
  role: WorkspaceMembershipRoles;
  updatedAt: string;
  createdAt: string;
}
