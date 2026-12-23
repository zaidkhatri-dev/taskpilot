import type { ApiResponse, EmptyResponse } from "./common.js";
import type { AvatarId } from "../user/avatar.js";

export interface UserProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  email: string;
  avatarId: AvatarId | null;
}

export interface WorkspaceInvitation {
  id: string;
  name: string;
}

export interface UsernameAvailability {
  username: string | null;
}

export type GetMeResponse = ApiResponse<UserProfile> | EmptyResponse;

export type UpdateMeResponse = ApiResponse<UserProfile> | EmptyResponse;

export type GetWorkspaceInvitationsResponse = ApiResponse<
  WorkspaceInvitation[]
>;

export type CheckUsernameAvailabilityResponse =
  ApiResponse<UsernameAvailability>;
