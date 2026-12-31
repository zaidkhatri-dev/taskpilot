import { AppError } from "@/errors/app-error/app-error.js";
import {
  createWorkspace,
  getMyWorkspaces,
  updateWorkspace,
  deleteWorkspace,
  getWorkspaceById,
  getUserByEmail,
  getUserById,
} from "./repository.js";
import { checkTargetPermission } from "@repo/shared/utility/workspace";
import {
  removeUserFromWorkspace,
  getWorkspaceUsers,
  processWorkspaceInvitation,
  inviteUser,
  getUserWorkspaceMembershipFromIds,
  changeUserRole,
  transferOwnership,
  getWorkspaceAllUsers,
} from "@/modules/membership/repository.js";
import {
  getRoleChangeType,
  getWorkspaceInvitationEmailBody,
  isRoleChangeValid,
} from "@/utils/workspace/workspace.js";
import { EmailJobData } from "@repo/shared/contracts/jobs/email";
import { TARGET_PERMISSIONS } from "@repo/shared/contracts/permissions/workspace";
import type { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";
import { serverConfig } from "@/config.js";
import { getEmailQueue } from "@repo/email/queue";

export const getMyWorkspacesService = async (userId: string) => {
  const workspaces = await getMyWorkspaces(userId);
  return workspaces;
};

export const createWorkspaceService = async (userId: string, name: string) => {
  const workspace = await createWorkspace(userId, name);
  return workspace;
};

export const updateWorkspaceService = async (
  workspaceId: string,
  name: string,
) => {
  const updatedWorkspace = await updateWorkspace(workspaceId, name);

  if (!updatedWorkspace) {
    throw new AppError(
      "Workspace you are trying to update does not exist",
      404,
    );
  }
  return updatedWorkspace;
};

export const leaveWorkspaceService = async (
  userId: string,
  workspaceId: string,
) => {
  const result = await removeUserFromWorkspace(workspaceId, userId);
  if (!result) {
    throw new AppError("User not found in workspace", 404);
  }
};

export const removeUserFromWorkspaceService = async (
  role: WorkspaceMembershipRoles,
  workspaceId: string,
  targetUserId: string,
) => {
  const targetMembership = await getUserWorkspaceMembershipFromIds(
    workspaceId,
    targetUserId,
  );
  if (!targetMembership) {
    throw new AppError("User not found in workspace", 404);
  }

  if (!checkTargetPermission("user:remove", role, targetMembership.role)) {
    throw new AppError(
      "You do not have permission to perform this action",
      403,
    );
  }

  const result = await removeUserFromWorkspace(workspaceId, targetUserId);
  if (!result) {
    throw new AppError("User not found in workspace", 404);
  }
};

export interface GetWorkspaceUsersServiceOptions {
  status: "accepted" | "pending";
  page: number;
  limit: number;
  name?: string;
}

export const getWorkspaceUsersService = async (
  role: WorkspaceMembershipRoles,
  workspaceId: string,
  options: GetWorkspaceUsersServiceOptions,
) => {
  const allowedRoles = TARGET_PERMISSIONS["user:view"][role]!;

  const users = await getWorkspaceUsers({
    workspaceId,
    allowedRoles,
    ...options,
  });

  return users;
};

export const getWorkspaceAllUsersService = async (
  workspaceId: string,
  name?: string,
) => {
  const users = await getWorkspaceAllUsers(workspaceId, name);

  return users;
};

export const workspaceInvitationService = async (
  userId: string,
  workspaceId: string,
  accepted: boolean,
) => {
  const invitation = await processWorkspaceInvitation(
    workspaceId,
    userId,
    accepted,
  );

  if (!invitation) {
    throw new AppError("Workspace invitation not found", 404);
  }

  return invitation;
};

export const deleteWorkspaceService = async (workspaceId: string) => {
  await deleteWorkspace(workspaceId);
};

export const inviteUserService = async (
  userRole: WorkspaceMembershipRoles,
  userId: string,
  workspaceId: string,
  email: string,
  role: "admin" | "member",
) => {
  if (!checkTargetPermission("user:invite", userRole, role)) {
    throw new AppError("You don't have permission to perform this action", 403);
  }

  const workspace = await getWorkspaceById(workspaceId);
  if (!workspace) {
    throw new AppError("Workspace not found", 404);
  }

  const user = await getUserByEmail(email);
  if (!user) {
    throw new AppError("Invited user not found", 404);
  }

  const inviter = await getUserById(userId);
  if (!inviter) {
    throw new AppError("User not found", 404);
  }

  if (inviter.email === email) {
    throw new AppError("You cannot invite yourself", 400);
  }

  const invitationLink = `${serverConfig.CORS_ORIGIN}/settings/invitations`;
  const emailBody = getWorkspaceInvitationEmailBody(
    email,
    invitationLink,
    workspace.name,
  );
  const invitation = await inviteUser(workspaceId, user.id, role);

  const jobData: EmailJobData = {
    from: `${serverConfig.APP_NAME} <${serverConfig.INVITATION_EMAIL}>`,
    to: email,
    subject: `Your invitation to join ${workspace.name}`,
    html: emailBody,
  };

  const emailQueue = getEmailQueue({
    redisUrl: serverConfig.REDIS_URL,
    maxRetries: serverConfig.EMAIL_WORKER_MAX_RETRY,
    attemptDelay: serverConfig.EMAIL_WORKER_ATTEMPT_DELAY,
  });
  await emailQueue.add("send-email", jobData);

  return invitation;
};

export const changeUserRoleService = async (
  workspaceId: string,
  targetUserId: string,
  role: "admin" | "member",
) => {
  const targetMembership = await getUserWorkspaceMembershipFromIds(
    workspaceId,
    targetUserId,
  );
  if (!targetMembership) {
    throw new AppError("User not found in workspace", 404);
  }

  if (!isRoleChangeValid(targetMembership.role, role)) {
    throw new AppError("Invalid role change", 400);
  }

  await changeUserRole(workspaceId, targetUserId, role);
  return {
    roleChangeType: getRoleChangeType(targetMembership.role, role),
  };
};

export const transferOwnershipService = async (
  userId: string,
  workspaceId: string,
  targetUserId: string,
) => {
  const targetMembership = await getUserWorkspaceMembershipFromIds(
    workspaceId,
    targetUserId,
  );
  if (!targetMembership) {
    throw new AppError("User not found in workspace", 404);
  }

  if (targetMembership.role !== "admin") {
    throw new AppError("Only admins can be transferred ownership", 400);
  }

  await transferOwnership(workspaceId, userId, targetUserId);
};
