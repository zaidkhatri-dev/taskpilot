import { describe, test, expect, mock, beforeEach } from "bun:test";
import { TARGET_PERMISSIONS } from "@repo/shared/contracts/permissions/workspace";
import {
  createMockEmailQueue,
  expectAppError,
  expectEmailQueued,
  resetMocks,
  resolves,
} from "@/utils/test/services-test-utils.js";
import { serverConfig } from "@/config.js";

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

const emailQueue = createMockEmailQueue();

const allMocks = [
  mockCreateWorkspace,
  mockGetMyWorkspaces,
  mockUpdateWorkspace,
  mockDeleteWorkspace,
  mockGetWorkspaceById,
  mockGetUserByEmail,
  mockGetUserById,
  mockRemoveUserFromWorkspace,
  mockGetWorkspaceUsers,
  mockProcessWorkspaceInvitation,
  mockInviteUser,
  mockGetUserWorkspaceMembershipFromIds,
  mockChangeUserRole,
  mockTransferOwnership,
  mockGetWorkspaceAllUsers,
];

void mock.module("./repository.js", () => ({
  createWorkspace: mockCreateWorkspace,
  getMyWorkspaces: mockGetMyWorkspaces,
  updateWorkspace: mockUpdateWorkspace,
  deleteWorkspace: mockDeleteWorkspace,
  getWorkspaceById: mockGetWorkspaceById,
  getUserByEmail: mockGetUserByEmail,
  getUserById: mockGetUserById,
}));

const actualMembershipRepo = await import("@/modules/membership/repository.js");

void mock.module("@/modules/membership/repository.js", () => ({
  ...actualMembershipRepo,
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
  getEmailQueue: emailQueue.mockGetEmailQueue,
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

// ---------- helpers & fixtures ----------

const WS = "ws-1";
const USER_ID = "user-1";
const TARGET_USER_ID = "user-2";
const USER_NOT_FOUND_IN_WS = "User not found in workspace";

const makeWorkspace = (overrides: Record<string, unknown> = {}) => ({
  id: WS,
  name: "Acme",
  ...overrides,
});

const makeUser = (overrides: Record<string, unknown> = {}) => ({
  id: TARGET_USER_ID,
  email: "invitee@example.com",
  ...overrides,
});

const setupInviteLookupMocks = (
  opts: {
    workspace?: ReturnType<typeof makeWorkspace> | undefined;
    invitedUser?: ReturnType<typeof makeUser> | undefined;
    inviter?: ReturnType<typeof makeUser> | undefined;
  } = {},
) => {
  const workspace = "workspace" in opts ? opts.workspace : makeWorkspace();
  const invitedUser = "invitedUser" in opts ? opts.invitedUser : makeUser();
  const inviter =
    "inviter" in opts
      ? opts.inviter
      : makeUser({ id: USER_ID, email: "owner@example.com" });

  resolves(mockGetWorkspaceById, workspace);
  resolves(mockGetUserByEmail, invitedUser);
  resolves(mockGetUserById, inviter);
};

// ---------- tests ----------

describe("workspace services", () => {
  beforeEach(() => {
    resetMocks(...allMocks);
    emailQueue.reset();
  });

  describe("updateWorkspaceService", () => {
    test("throws 404 AppError when workspace does not exist", async () => {
      resolves(mockUpdateWorkspace, undefined);

      await expectAppError(
        () => updateWorkspaceService(WS, "New Name"),
        404,
        "Workspace you are trying to update does not exist",
      );
    });

    test("returns updated workspace when found", async () => {
      const updated = makeWorkspace({ name: "New Name" });
      resolves(mockUpdateWorkspace, updated);

      const result = await updateWorkspaceService(WS, "New Name");

      expect(result).toEqual(updated);
    });
  });

  describe("leaveWorkspaceService", () => {
    test("throws 404 AppError when user is not in workspace", async () => {
      resolves(mockRemoveUserFromWorkspace, null);

      await expectAppError(
        () => leaveWorkspaceService(USER_ID, WS),
        404,
        USER_NOT_FOUND_IN_WS,
      );
    });

    test("resolves when user leaves workspace", async () => {
      resolves(mockRemoveUserFromWorkspace, "mem-1");

      await expect(leaveWorkspaceService(USER_ID, WS)).resolves.toBeUndefined();
      expect(mockRemoveUserFromWorkspace).toHaveBeenCalledWith(WS, USER_ID);
    });
  });

  describe("removeUserFromWorkspaceService", () => {
    test("throws 404 AppError when target user is not in workspace", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, undefined);

      await expectAppError(
        () => removeUserFromWorkspaceService("owner", WS, TARGET_USER_ID),
        404,
        USER_NOT_FOUND_IN_WS,
      );
    });

    test("throws 403 AppError when actor lacks permission to remove target role", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: TARGET_USER_ID,
        workspaceId: WS,
        role: "owner",
      });

      await expectAppError(
        () => removeUserFromWorkspaceService("admin", WS, TARGET_USER_ID),
        403,
        "You do not have permission to perform this action",
      );
      expect(mockRemoveUserFromWorkspace).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when removeUserFromWorkspace returns null", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: TARGET_USER_ID,
        workspaceId: WS,
        role: "member",
      });
      resolves(mockRemoveUserFromWorkspace, null);

      await expectAppError(
        () => removeUserFromWorkspaceService("admin", WS, TARGET_USER_ID),
        404,
        USER_NOT_FOUND_IN_WS,
      );
    });

    test("removes user when actor has permission", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: TARGET_USER_ID,
        workspaceId: WS,
        role: "member",
      });
      resolves(mockRemoveUserFromWorkspace, "mem-2");

      await expect(
        removeUserFromWorkspaceService("admin", WS, TARGET_USER_ID),
      ).resolves.toBeUndefined();
      expect(mockRemoveUserFromWorkspace).toHaveBeenCalledWith(
        WS,
        TARGET_USER_ID,
      );
    });
  });

  describe("getWorkspaceUsersService", () => {
    test("passes allowedRoles for the actor role to getWorkspaceUsers", async () => {
      const users = { users: [], page: 1, totalPages: 1 };
      resolves(mockGetWorkspaceUsers, users);

      const result = await getWorkspaceUsersService("admin", WS, {
        status: "accepted",
        page: 1,
        limit: 10,
      });

      expect(mockGetWorkspaceUsers).toHaveBeenCalledWith({
        workspaceId: WS,
        allowedRoles: TARGET_PERMISSIONS["user:view"]["admin"],
        status: "accepted",
        page: 1,
        limit: 10,
      });
      expect(result).toEqual(users);
    });
  });

  describe("workspaceInvitationService", () => {
    test("throws 404 AppError when invitation is not found", async () => {
      resolves(mockProcessWorkspaceInvitation, undefined);

      await expectAppError(
        () => workspaceInvitationService(USER_ID, WS, true),
        404,
        "Workspace invitation not found",
      );
    });

    test("returns processed invitation when found", async () => {
      const invitation = { id: "inv-1" };
      resolves(mockProcessWorkspaceInvitation, invitation);

      const result = await workspaceInvitationService(USER_ID, WS, true);

      expect(result).toEqual(invitation);
    });
  });

  describe("inviteUserService", () => {
    test("throws 403 AppError when actor lacks permission to invite role", async () => {
      await expectAppError(
        () =>
          inviteUserService(
            "member",
            USER_ID,
            WS,
            "invitee@example.com",
            "member",
          ),
        403,
        "You don't have permission to perform this action",
      );
      expect(mockGetWorkspaceById).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when workspace is not found", async () => {
      resolves(mockGetWorkspaceById, undefined);

      await expectAppError(
        () =>
          inviteUserService(
            "owner",
            USER_ID,
            WS,
            "invitee@example.com",
            "member",
          ),
        404,
        "Workspace not found",
      );
    });

    test("throws 404 AppError when invited user is not found", async () => {
      setupInviteLookupMocks({ invitedUser: undefined });

      await expectAppError(
        () =>
          inviteUserService(
            "owner",
            USER_ID,
            WS,
            "invitee@example.com",
            "member",
          ),
        404,
        "Invited user not found",
      );
    });

    test("throws 404 AppError when inviter is not found", async () => {
      setupInviteLookupMocks({ inviter: undefined });

      await expectAppError(
        () =>
          inviteUserService(
            "owner",
            USER_ID,
            WS,
            "invitee@example.com",
            "member",
          ),
        404,
        "User not found",
      );
    });

    test("throws 400 AppError when inviter invites themselves", async () => {
      const self = makeUser({ id: USER_ID, email: "self@example.com" });
      setupInviteLookupMocks({ invitedUser: self, inviter: self });

      await expectAppError(
        () =>
          inviteUserService("owner", USER_ID, WS, "self@example.com", "member"),
        400,
        "You cannot invite yourself",
      );
      expect(mockInviteUser).not.toHaveBeenCalled();
    });

    test("invites user and enqueues invitation email when valid", async () => {
      const invitation = { id: "inv-1" };
      setupInviteLookupMocks();
      resolves(mockInviteUser, invitation);
      resolves(emailQueue.mockEmailAdd, undefined);

      const result = await inviteUserService(
        "owner",
        USER_ID,
        WS,
        "invitee@example.com",
        "member",
      );

      expect(mockInviteUser).toHaveBeenCalledWith(WS, TARGET_USER_ID, "member");
      expectEmailQueued(emailQueue.mockGetEmailQueue);
      expect(emailQueue.mockEmailAdd).toHaveBeenCalledWith(
        "send-email",
        expect.objectContaining({
          from: `${serverConfig.APP_NAME} <${serverConfig.INVITATION_EMAIL}>`,
          to: "invitee@example.com",
          subject: "Your invitation to join Acme",
          html: expect.any(String),
        }),
      );
      expect(result).toEqual(invitation);
    });
  });

  describe("changeUserRoleService", () => {
    test("throws 404 AppError when target user is not in workspace", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, undefined);

      await expectAppError(
        () => changeUserRoleService(WS, TARGET_USER_ID, "admin"),
        404,
        USER_NOT_FOUND_IN_WS,
      );
    });

    test("throws 400 AppError when role change is invalid", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: TARGET_USER_ID,
        workspaceId: WS,
        role: "admin",
      });

      await expectAppError(
        () => changeUserRoleService(WS, TARGET_USER_ID, "admin"),
        400,
        "Invalid role change",
      );
      expect(mockChangeUserRole).not.toHaveBeenCalled();
    });

    test("changes role and returns roleChangeType when valid", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: TARGET_USER_ID,
        workspaceId: WS,
        role: "member",
      });
      resolves(mockChangeUserRole, undefined);

      const result = await changeUserRoleService(WS, TARGET_USER_ID, "admin");

      expect(mockChangeUserRole).toHaveBeenCalledWith(
        WS,
        TARGET_USER_ID,
        "admin",
      );
      expect(result).toEqual({ roleChangeType: "promoted" });
    });
  });

  describe("transferOwnershipService", () => {
    test("throws 404 AppError when target user is not in workspace", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, undefined);

      await expectAppError(
        () => transferOwnershipService(USER_ID, WS, TARGET_USER_ID),
        404,
        USER_NOT_FOUND_IN_WS,
      );
    });

    test("throws 400 AppError when target user is not an admin", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: TARGET_USER_ID,
        workspaceId: WS,
        role: "member",
      });

      await expectAppError(
        () => transferOwnershipService(USER_ID, WS, TARGET_USER_ID),
        400,
        "Only admins can be transferred ownership",
      );
      expect(mockTransferOwnership).not.toHaveBeenCalled();
    });

    test("transfers ownership when target user is an admin", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: TARGET_USER_ID,
        workspaceId: WS,
        role: "admin",
      });
      resolves(mockTransferOwnership, undefined);

      await expect(
        transferOwnershipService(USER_ID, WS, TARGET_USER_ID),
      ).resolves.toBeUndefined();
      expect(mockTransferOwnership).toHaveBeenCalledWith(
        WS,
        USER_ID,
        TARGET_USER_ID,
      );
    });
  });
});
