import { describe, it, expect, mock, beforeEach } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";
import { serverConfig } from "@/config.js";
import { TARGET_PERMISSIONS } from "@repo/shared/contracts/permissions/workspace";

const mockCreateWorkspace = mock();
const mockGetMyWorkspaces = mock();
const mockUpdateWorkspace = mock();
const mockDeleteWorkspace = mock();
const mockGetWorkspaceById = mock();
const mockGetUserByEmail = mock();
const mockGetUserById = mock();

const mockRemoveUserFromWorkspace = mock();
const mockGetWorkspaceUsers = mock();
const mockProcessWorkspaceInvitation = mock();
const mockInviteUser = mock();
const mockGetUserWorkspaceMembershipFromIds = mock();
const mockChangeUserRole = mock();
const mockTransferOwnership = mock();
const mockGetWorkspaceAllUsers = mock();

const mockEmailAdd = mock();
const mockGetEmailQueue = mock(() => ({ add: mockEmailAdd }));

void mock.module("./repository.js", () => ({
  createWorkspace: mockCreateWorkspace,
  getMyWorkspaces: mockGetMyWorkspaces,
  updateWorkspace: mockUpdateWorkspace,
  deleteWorkspace: mockDeleteWorkspace,
  getWorkspaceById: mockGetWorkspaceById,
  getUserByEmail: mockGetUserByEmail,
  getUserById: mockGetUserById,
}));

void mock.module("@/modules/membership/repository.js", () => ({
  removeUserFromWorkspace: mockRemoveUserFromWorkspace,
  getWorkspaceUsers: mockGetWorkspaceUsers,
  processWorkspaceInvitation: mockProcessWorkspaceInvitation,
  inviteUser: mockInviteUser,
  getUserWorkspaceMembershipFromIds: mockGetUserWorkspaceMembershipFromIds,
  changeUserRole: mockChangeUserRole,
  transferOwnership: mockTransferOwnership,
  getWorkspaceAllUsers: mockGetWorkspaceAllUsers,
}));

void mock.module("@repo/email/queue", () => ({
  getEmailQueue: mockGetEmailQueue,
}));

const {
  updateWorkspaceService,
  leaveWorkspaceService,
  removeUserFromWorkspaceService,
  getWorkspaceUsersService,
  workspaceInvitationService,
  inviteUserService,
  changeUserRoleService,
  transferOwnershipService,
} = await import("./services.js");

describe("workspace services", () => {
  beforeEach(() => {
    mockCreateWorkspace.mockReset();
    mockGetMyWorkspaces.mockReset();
    mockUpdateWorkspace.mockReset();
    mockDeleteWorkspace.mockReset();
    mockGetWorkspaceById.mockReset();
    mockGetUserByEmail.mockReset();
    mockGetUserById.mockReset();
    mockRemoveUserFromWorkspace.mockReset();
    mockGetWorkspaceUsers.mockReset();
    mockProcessWorkspaceInvitation.mockReset();
    mockInviteUser.mockReset();
    mockGetUserWorkspaceMembershipFromIds.mockReset();
    mockChangeUserRole.mockReset();
    mockTransferOwnership.mockReset();
    mockGetWorkspaceAllUsers.mockReset();
    mockEmailAdd.mockReset();
    mockGetEmailQueue.mockClear();
  });

  describe("updateWorkspaceService", () => {
    it("throws 404 AppError when workspace does not exist", async () => {
      mockUpdateWorkspace.mockResolvedValue(null);

      const err = await updateWorkspaceService("ws-1", "New Name").catch(
        (e) => e,
      );

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Workspace you are trying to update does not exist",
      );
    });

    it("returns updated workspace when found", async () => {
      const updated = { id: "ws-1", name: "New Name" };
      mockUpdateWorkspace.mockResolvedValue(updated);

      const result = await updateWorkspaceService("ws-1", "New Name");

      expect(result).toEqual(updated);
    });
  });

  describe("leaveWorkspaceService", () => {
    it("throws 404 AppError when user is not in workspace", async () => {
      mockRemoveUserFromWorkspace.mockResolvedValue(null);

      const err = await leaveWorkspaceService("user-1", "ws-1").catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("User not found in workspace");
    });

    it("resolves when user leaves workspace", async () => {
      mockRemoveUserFromWorkspace.mockResolvedValue({ id: "mem-1" });

      await expect(
        leaveWorkspaceService("user-1", "ws-1"),
      ).resolves.toBeUndefined();
      expect(mockRemoveUserFromWorkspace).toHaveBeenCalledWith(
        "ws-1",
        "user-1",
      );
    });
  });

  describe("removeUserFromWorkspaceService", () => {
    it("throws 404 AppError when target user is not in workspace", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue(null);

      const err = await removeUserFromWorkspaceService(
        "owner",
        "ws-1",
        "user-2",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("User not found in workspace");
    });

    it("throws 403 AppError when actor lacks permission to remove target role", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({
        role: "owner",
      });

      const err = await removeUserFromWorkspaceService(
        "admin",
        "ws-1",
        "user-2",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
      expect(err.message).toBe(
        "You do not have permission to perform this action",
      );
      expect(mockRemoveUserFromWorkspace).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when removeUserFromWorkspace returns null", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({
        role: "member",
      });
      mockRemoveUserFromWorkspace.mockResolvedValue(null);

      const err = await removeUserFromWorkspaceService(
        "admin",
        "ws-1",
        "user-2",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("User not found in workspace");
    });

    it("removes user when actor has permission", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({
        role: "member",
      });
      mockRemoveUserFromWorkspace.mockResolvedValue({ id: "mem-2" });

      await expect(
        removeUserFromWorkspaceService("admin", "ws-1", "user-2"),
      ).resolves.toBeUndefined();
      expect(mockRemoveUserFromWorkspace).toHaveBeenCalledWith(
        "ws-1",
        "user-2",
      );
    });
  });

  describe("getWorkspaceUsersService", () => {
    it("passes allowedRoles for the actor role to getWorkspaceUsers", async () => {
      const users = { users: [], page: 1, totalPages: 1 };
      mockGetWorkspaceUsers.mockResolvedValue(users);

      const result = await getWorkspaceUsersService("admin", "ws-1", {
        status: "accepted",
        page: 1,
        limit: 10,
      });

      expect(mockGetWorkspaceUsers).toHaveBeenCalledWith({
        workspaceId: "ws-1",
        allowedRoles: TARGET_PERMISSIONS["user:view"]["admin"],
        status: "accepted",
        page: 1,
        limit: 10,
      });
      expect(result).toEqual(users);
    });
  });

  describe("workspaceInvitationService", () => {
    it("throws 404 AppError when invitation is not found", async () => {
      mockProcessWorkspaceInvitation.mockResolvedValue(null);

      const err = await workspaceInvitationService(
        "user-1",
        "ws-1",
        true,
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Workspace invitation not found");
    });

    it("returns processed invitation when found", async () => {
      const invitation = { id: "inv-1", status: "accepted" };
      mockProcessWorkspaceInvitation.mockResolvedValue(invitation);

      const result = await workspaceInvitationService("user-1", "ws-1", true);

      expect(result).toEqual(invitation);
    });
  });

  describe("inviteUserService", () => {
    it("throws 403 AppError when actor lacks permission to invite role", async () => {
      const err = await inviteUserService(
        "member",
        "user-1",
        "ws-1",
        "invitee@example.com",
        "member",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
      expect(err.message).toBe(
        "You don't have permission to perform this action",
      );
      expect(mockGetWorkspaceById).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when workspace is not found", async () => {
      mockGetWorkspaceById.mockResolvedValue(null);

      const err = await inviteUserService(
        "owner",
        "user-1",
        "ws-1",
        "invitee@example.com",
        "member",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Workspace not found");
    });

    it("throws 404 AppError when invited user is not found", async () => {
      mockGetWorkspaceById.mockResolvedValue({ id: "ws-1", name: "Acme" });
      mockGetUserByEmail.mockResolvedValue(null);

      const err = await inviteUserService(
        "owner",
        "user-1",
        "ws-1",
        "invitee@example.com",
        "member",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Invited user not found");
    });

    it("throws 404 AppError when inviter is not found", async () => {
      mockGetWorkspaceById.mockResolvedValue({ id: "ws-1", name: "Acme" });
      mockGetUserByEmail.mockResolvedValue({
        id: "user-2",
        email: "invitee@example.com",
      });
      mockGetUserById.mockResolvedValue(null);

      const err = await inviteUserService(
        "owner",
        "user-1",
        "ws-1",
        "invitee@example.com",
        "member",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("User not found");
    });

    it("throws 400 AppError when inviter invites themselves", async () => {
      mockGetWorkspaceById.mockResolvedValue({ id: "ws-1", name: "Acme" });
      mockGetUserByEmail.mockResolvedValue({
        id: "user-1",
        email: "self@example.com",
      });
      mockGetUserById.mockResolvedValue({
        id: "user-1",
        email: "self@example.com",
      });

      const err = await inviteUserService(
        "owner",
        "user-1",
        "ws-1",
        "self@example.com",
        "member",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("You cannot invite yourself");
      expect(mockInviteUser).not.toHaveBeenCalled();
    });

    it("invites user and enqueues invitation email when valid", async () => {
      const invitation = { id: "inv-1", role: "member" };
      mockGetWorkspaceById.mockResolvedValue({ id: "ws-1", name: "Acme" });
      mockGetUserByEmail.mockResolvedValue({
        id: "user-2",
        email: "invitee@example.com",
      });
      mockGetUserById.mockResolvedValue({
        id: "user-1",
        email: "owner@example.com",
      });
      mockInviteUser.mockResolvedValue(invitation);
      mockEmailAdd.mockResolvedValue(undefined);

      const result = await inviteUserService(
        "owner",
        "user-1",
        "ws-1",
        "invitee@example.com",
        "member",
      );

      expect(mockInviteUser).toHaveBeenCalledWith("ws-1", "user-2", "member");
      expect(mockGetEmailQueue).toHaveBeenCalledWith({
        redisUrl: serverConfig.REDIS_URL,
        maxRetries: serverConfig.EMAIL_WORKER_MAX_RETRY,
        attemptDelay: serverConfig.EMAIL_WORKER_ATTEMPT_DELAY,
      });
      expect(mockEmailAdd).toHaveBeenCalledWith(
        "send-email",
        expect.objectContaining({
          from: serverConfig.SENDER_EMAIL,
          to: "invitee@example.com",
          subject: "Your invitation to join Acme",
          html: expect.any(String),
        }),
      );
      expect(result).toEqual(invitation);
    });
  });

  describe("changeUserRoleService", () => {
    it("throws 404 AppError when target user is not in workspace", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue(null);

      const err = await changeUserRoleService("ws-1", "user-2", "admin").catch(
        (e) => e,
      );

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("User not found in workspace");
    });

    it("throws 400 AppError when role change is invalid", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({
        role: "admin",
      });

      const err = await changeUserRoleService("ws-1", "user-2", "admin").catch(
        (e) => e,
      );

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("Invalid role change");
      expect(mockChangeUserRole).not.toHaveBeenCalled();
    });

    it("changes role and returns roleChangeType when valid", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({
        role: "member",
      });
      mockChangeUserRole.mockResolvedValue(undefined);

      const result = await changeUserRoleService("ws-1", "user-2", "admin");

      expect(mockChangeUserRole).toHaveBeenCalledWith(
        "ws-1",
        "user-2",
        "admin",
      );
      expect(result).toEqual({ roleChangeType: "promoted" });
    });
  });

  describe("transferOwnershipService", () => {
    it("throws 404 AppError when target user is not in workspace", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue(null);

      const err = await transferOwnershipService(
        "user-1",
        "ws-1",
        "user-2",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("User not found in workspace");
    });

    it("throws 400 AppError when target user is not an admin", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({
        role: "member",
      });

      const err = await transferOwnershipService(
        "user-1",
        "ws-1",
        "user-2",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("Only admins can be transferred ownership");
      expect(mockTransferOwnership).not.toHaveBeenCalled();
    });

    it("transfers ownership when target user is an admin", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({
        role: "admin",
      });
      mockTransferOwnership.mockResolvedValue(undefined);

      await expect(
        transferOwnershipService("user-1", "ws-1", "user-2"),
      ).resolves.toBeUndefined();
      expect(mockTransferOwnership).toHaveBeenCalledWith(
        "ws-1",
        "user-1",
        "user-2",
      );
    });
  });
});
