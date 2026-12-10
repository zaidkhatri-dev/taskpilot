import type { ApiResponse } from "./common.js";
import type { WorkspaceMembershipRoles } from "../permissions/roles.js";
export interface WorkspaceItem {
    id: string;
    name: string;
}
export interface WorkspaceItemWithRole extends WorkspaceItem {
    role: WorkspaceMembershipRoles;
}
export interface WorkspaceUser {
    userId: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarId: string | null;
    role: WorkspaceMembershipRoles;
    joinedOn?: Date;
    invitedOn?: Date;
}
export interface WorkspaceUsersResponse {
    users: WorkspaceUser[];
    page: number;
    totalPages: number;
}
export interface WorkspaceAllUsers {
    userId: string;
    firstName: string | null;
    lastName: string | null;
    avatarId: string | null;
}
export type GetMyWorkspacesResponse = ApiResponse<WorkspaceItemWithRole[]>;
export type CreateWorkspaceResponse = ApiResponse<WorkspaceItem>;
export type UpdateWorkspaceResponse = ApiResponse<WorkspaceItem>;
export type GetWorkspaceUsersResponse = ApiResponse<WorkspaceUsersResponse>;
export type GetWorkspaceAllUsersResponse = ApiResponse<WorkspaceAllUsers[]>;
//# sourceMappingURL=workspace.d.ts.map