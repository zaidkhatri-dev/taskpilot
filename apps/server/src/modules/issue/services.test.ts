import { describe, it, expect, mock, beforeEach } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";
import type { CreateIssueParams } from "@app-types/issue.js";

const mockGetUserWorkspaceMembershipFromIds = mock();
const mockCreateIssue = mock();
const mockGetIssue = mock();
const mockGetIssueById = mock();
const mockUpdateIssue = mock();
const mockUpdateIssueAssignee = mock();
const mockMoveIssue = mock();
const mockDeleteIssue = mock();
const mockGetIssueComments = mock();

void mock.module("@/modules/membership/repository.js", () => ({
  getUserWorkspaceMembershipFromIds: mockGetUserWorkspaceMembershipFromIds,
}));

void mock.module("./repository.js", () => ({
  createIssue: mockCreateIssue,
  getIssue: mockGetIssue,
  getIssueById: mockGetIssueById,
  updateIssue: mockUpdateIssue,
  updateIssueAssignee: mockUpdateIssueAssignee,
  moveIssue: mockMoveIssue,
  deleteIssue: mockDeleteIssue,
  getIssueComments: mockGetIssueComments,
}));

const {
  createIssueService,
  getIssueService,
  assignIssueService,
  updateIssueService,
  moveIssueService,
  deleteIssueService,
} = await import("./services.js");

describe("issue services", () => {
  beforeEach(() => {
    mockGetUserWorkspaceMembershipFromIds.mockReset();
    mockCreateIssue.mockReset();
    mockGetIssue.mockReset();
    mockGetIssueById.mockReset();
    mockUpdateIssue.mockReset();
    mockUpdateIssueAssignee.mockReset();
    mockMoveIssue.mockReset();
    mockDeleteIssue.mockReset();
    mockGetIssueComments.mockReset();
  });

  describe("createIssueService", () => {
    const baseParams: CreateIssueParams = {
      workspaceId: "ws-1",
      sectionId: "sec-1",
      title: "Fix bug",
      deadline: null,
      description: null,
      assignedToId: null,
      createdById: "user-1",
    };

    it("throws Error when assignedToId is not a member of the workspace", async () => {
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue(null);

      await expect(
        createIssueService({ ...baseParams, assignedToId: "user-2" }),
      ).rejects.toThrow("User is not a member of this workspace");
      expect(mockCreateIssue).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when section is not found", async () => {
      mockCreateIssue.mockResolvedValue(null);

      const err = await createIssueService(baseParams).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Section not found");
    });

    it("creates and returns issue when assigned user is a workspace member", async () => {
      const created = { id: "issue-1", title: "Fix bug" };
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({ role: "member" });
      mockCreateIssue.mockResolvedValue(created);

      const result = await createIssueService({
        ...baseParams,
        assignedToId: "user-2",
      });

      expect(mockGetUserWorkspaceMembershipFromIds).toHaveBeenCalledWith(
        "ws-1",
        "user-2",
      );
      expect(result).toEqual(created);
    });
  });

  describe("getIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      mockGetIssue.mockResolvedValue(null);

      const err = await getIssueService("issue-1", "ws-1").catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
    });

    it("returns issue when found", async () => {
      const issue = { id: "issue-1", title: "Fix bug" };
      mockGetIssue.mockResolvedValue(issue);

      const result = await getIssueService("issue-1", "ws-1");

      expect(result).toEqual(issue);
    });
  });

  describe("assignIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      mockGetIssueById.mockResolvedValue(null);

      const err = await assignIssueService(
        "issue-1",
        "ws-1",
        "user-2",
        "user-1",
        "admin",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
    });

    it("throws 400 AppError when assigned user is not a workspace member", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        assignedToId: null,
        createdById: "user-1",
      });
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue(null);

      const err = await assignIssueService(
        "issue-1",
        "ws-1",
        "user-2",
        "user-1",
        "admin",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("Assigned user is not a member of this workspace");
      expect(mockUpdateIssueAssignee).not.toHaveBeenCalled();
    });

    it("returns existing issue without updating when assignment is a no-op", async () => {
      const existing = {
        id: "issue-1",
        assignedToId: "user-2",
        createdById: "user-1",
      };
      mockGetIssueById.mockResolvedValue(existing);
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({ role: "member" });

      const result = await assignIssueService(
        "issue-1",
        "ws-1",
        "user-2",
        "user-1",
        "admin",
      );

      expect(result).toEqual(existing);
      expect(mockUpdateIssueAssignee).not.toHaveBeenCalled();
    });

    it("throws 403 AppError when user is not allowed to perform assignment", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        assignedToId: null,
        createdById: "other-user",
      });
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({ role: "member" });

      const err = await assignIssueService(
        "issue-1",
        "ws-1",
        "user-2",
        "user-1",
        "member",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
      expect(err.message).toBe(
        "You don't have permission to perform this action",
      );
      expect(mockUpdateIssueAssignee).not.toHaveBeenCalled();
    });

    it("throws 409 AppError when optimistic update returns null", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        assignedToId: null,
        createdById: "user-1",
      });
      mockGetUserWorkspaceMembershipFromIds.mockResolvedValue({ role: "member" });
      mockUpdateIssueAssignee.mockResolvedValue(null);

      const err = await assignIssueService(
        "issue-1",
        "ws-1",
        "user-2",
        "user-1",
        "admin",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(409);
      expect(err.message).toBe("This issue was just changed, please retry");
    });

    it("unassigns issue when assignToId is null and user is allowed", async () => {
      const updated = { id: "issue-1", assignedToId: null };
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        assignedToId: "user-1",
        createdById: "other-user",
      });
      mockUpdateIssueAssignee.mockResolvedValue(updated);

      const result = await assignIssueService(
        "issue-1",
        "ws-1",
        null,
        "user-1",
        "member",
      );

      expect(mockGetUserWorkspaceMembershipFromIds).not.toHaveBeenCalled();
      expect(mockUpdateIssueAssignee).toHaveBeenCalledWith(
        "issue-1",
        "user-1",
        null,
      );
      expect(result).toEqual(updated);
    });
  });

  describe("updateIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      mockGetIssueById.mockResolvedValue(null);

      const err = await updateIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "admin",
        "New title",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
    });

    it("throws 403 AppError when member is not the creator", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "other-user",
        title: "Old",
      });

      const err = await updateIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
        "New title",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
      expect(err.message).toBe("You are not authorized to perform this action");
      expect(mockUpdateIssue).not.toHaveBeenCalled();
    });

    it("returns existing issue without updating when values are unchanged", async () => {
      const existing = {
        id: "issue-1",
        createdById: "user-1",
        title: "Same",
        description: "Desc",
        deadline: null,
      };
      mockGetIssueById.mockResolvedValue(existing);

      const result = await updateIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
        "Same",
        "Desc",
        null,
      );

      expect(result).toEqual(existing);
      expect(mockUpdateIssue).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when updateIssue returns null", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "user-1",
        title: "Old",
        description: null,
        deadline: null,
      });
      mockUpdateIssue.mockResolvedValue(null);

      const err = await updateIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
        "New",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Issue you are trying to update does not exists",
      );
    });

    it("updates and returns issue when authorized and changed", async () => {
      const updated = { id: "issue-1", title: "New" };
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "other-user",
        title: "Old",
        description: null,
        deadline: null,
      });
      mockUpdateIssue.mockResolvedValue(updated);

      const result = await updateIssueService(
        "issue-1",
        "ws-1",
        "admin-1",
        "admin",
        "New",
      );

      expect(mockUpdateIssue).toHaveBeenCalledWith("issue-1", {
        title: "New",
        description: undefined,
        deadline: undefined,
      });
      expect(result).toEqual(updated);
    });
  });

  describe("moveIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      mockGetIssueById.mockResolvedValue(null);

      const err = await moveIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "admin",
        "sec-2",
        null,
        null,
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
    });

    it("throws 403 AppError when member is not the creator", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "other-user",
      });

      const err = await moveIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
        "sec-2",
        null,
        null,
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
      expect(err.message).toBe("You are not authorized to perform this action");
      expect(mockMoveIssue).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when section is not found", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "user-1",
      });
      mockMoveIssue.mockResolvedValue(null);

      const err = await moveIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
        "sec-2",
        null,
        null,
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Section not found");
    });

    it("throws AppError with repository error when move fails", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "user-1",
      });
      mockMoveIssue.mockResolvedValue({
        ok: false,
        message: "Invalid neighbor issue",
        status: 400,
      });

      const err = await moveIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
        "sec-2",
        "bad-id",
        null,
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("Invalid neighbor issue");
    });

    it("returns moved issue data when move succeeds", async () => {
      const movedData = { id: "issue-1", sectionId: "sec-2" };
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "user-1",
      });
      mockMoveIssue.mockResolvedValue({ ok: true, data: movedData });

      const result = await moveIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
        "sec-2",
        null,
        "issue-2",
      );

      expect(mockMoveIssue).toHaveBeenCalledWith(
        "issue-1",
        "ws-1",
        "sec-2",
        null,
        "issue-2",
      );
      expect(result).toEqual(movedData);
    });
  });

  describe("deleteIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      mockGetIssueById.mockResolvedValue(null);

      const err = await deleteIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "admin",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
    });

    it("throws 403 AppError when member is not the creator", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "other-user",
      });

      const err = await deleteIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
      expect(err.message).toBe("You are not authorized to perform this action");
      expect(mockDeleteIssue).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when deleteIssue returns null", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "user-1",
      });
      mockDeleteIssue.mockResolvedValue(null);

      const err = await deleteIssueService(
        "issue-1",
        "ws-1",
        "user-1",
        "member",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Issue you are trying to delete does not exists",
      );
    });

    it("resolves when issue is deleted by authorized user", async () => {
      mockGetIssueById.mockResolvedValue({
        id: "issue-1",
        createdById: "other-user",
      });
      mockDeleteIssue.mockResolvedValue({ id: "issue-1" });

      await expect(
        deleteIssueService("issue-1", "ws-1", "owner-1", "owner"),
      ).resolves.toBeUndefined();
      expect(mockDeleteIssue).toHaveBeenCalledWith("issue-1", "ws-1");
    });
  });
});
