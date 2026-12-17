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

const allMocks = [
  mockGetUserWorkspaceMembershipFromIds,
  mockCreateIssue,
  mockGetIssue,
  mockGetIssueById,
  mockUpdateIssue,
  mockUpdateIssueAssignee,
  mockMoveIssue,
  mockDeleteIssue,
  mockGetIssueComments,
];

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
  getIssueCommentsService,
  deleteIssueService,
} = await import("./services.js");

// ---------- helpers & fixtures ----------

type AnyMock = ReturnType<typeof mock>;

/** Single cast point so fixtures don't need to match repository return types exactly. */
const resolves = (fn: AnyMock, value: unknown) =>
  fn.mockResolvedValue(value as never);

const getError = async (fn: () => Promise<unknown>): Promise<AppError> => {
  try {
    await fn();
  } catch (e) {
    expect(e).toBeInstanceOf(AppError);
    return e as AppError;
  }
  throw new Error("Expected function to throw, but it resolved");
};

const WS = "ws-1";
const ISSUE_ID = "issue-1";

type IssueFixture = {
  id: string;
  title: string;
  description: string | null;
  deadline: string | null;
  position: string;
  createdById: string | null;
  assignedToId: string | null;
};

const makeIssue = (overrides: Partial<IssueFixture> = {}): IssueFixture => ({
  id: ISSUE_ID,
  title: "Fix bug",
  description: null,
  deadline: null,
  position: "a0",
  createdById: "user-1",
  assignedToId: null,
  ...overrides,
});

const makeGetIssueResult = (overrides: Record<string, unknown> = {}) => ({
  id: ISSUE_ID,
  title: "Fix bug",
  description: null,
  position: "a0",
  deadline: null,
  assignedTo: null,
  createdBy: {
    id: "user-1",
    firstName: "Jane",
    lastName: "Doe",
    avatarId: null,
  },
  ...overrides,
});

const NOT_AUTHORIZED = "You are not authorized to perform this action";

// ---------- tests ----------

describe("issue services", () => {
  beforeEach(() => {
    allMocks.forEach((m) => m.mockReset());
  });

  describe("createIssueService", () => {
    const baseParams: CreateIssueParams = {
      workspaceId: WS,
      sectionId: "sec-1",
      title: "Fix bug",
      deadline: null,
      description: null,
      assignedToId: null,
      createdById: "user-1",
    };

    it("throws 400 AppError when assignedToId is not a member of the workspace", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, null);

      const err = await getError(() =>
        createIssueService({ ...baseParams, assignedToId: "user-2" }),
      );

      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("User is not a member of this workspace");
      expect(mockCreateIssue).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when section is not found", async () => {
      resolves(mockCreateIssue, null);

      const err = await getError(() => createIssueService(baseParams));

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Section not found");
    });

    it("skips the membership check when no assignee is given", async () => {
      const created = makeIssue();
      resolves(mockCreateIssue, created);

      const result = await createIssueService(baseParams);

      expect(mockGetUserWorkspaceMembershipFromIds).not.toHaveBeenCalled();
      expect(mockCreateIssue).toHaveBeenCalledWith(baseParams);
      expect(result).toEqual(created);
    });

    it("creates and returns issue when assigned user is a workspace member", async () => {
      const created = makeIssue({ assignedToId: "user-2" });
      resolves(mockGetUserWorkspaceMembershipFromIds, { role: "member" });
      resolves(mockCreateIssue, created);

      const params = { ...baseParams, assignedToId: "user-2" };
      const result = await createIssueService(params);

      expect(mockGetUserWorkspaceMembershipFromIds).toHaveBeenCalledWith(
        WS,
        "user-2",
      );
      expect(mockCreateIssue).toHaveBeenCalledWith(params);
      expect(result).toEqual(created);
    });
  });

  describe("getIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssue, null);

      const err = await getError(() => getIssueService(ISSUE_ID, WS));

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
      expect(mockGetIssue).toHaveBeenCalledWith(ISSUE_ID, WS);
    });

    it("returns issue when found", async () => {
      const issue = makeGetIssueResult();
      resolves(mockGetIssue, issue);

      const result = await getIssueService(ISSUE_ID, WS);

      expect(mockGetIssue).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(result).toEqual(issue);
    });
  });

  describe("assignIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, null);

      const err = await getError(() =>
        assignIssueService(ISSUE_ID, WS, "user-2", "user-1", "admin"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockGetUserWorkspaceMembershipFromIds).not.toHaveBeenCalled();
    });

    it("throws 400 AppError when assigned user is not a workspace member", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockGetUserWorkspaceMembershipFromIds, null);

      const err = await getError(() =>
        assignIssueService(ISSUE_ID, WS, "user-2", "user-1", "admin"),
      );

      expect(err.statusCode).toBe(400);
      expect(err.message).toBe(
        "Assigned user is not a member of this workspace",
      );
      expect(mockGetUserWorkspaceMembershipFromIds).toHaveBeenCalledWith(
        WS,
        "user-2",
      );
      expect(mockUpdateIssueAssignee).not.toHaveBeenCalled();
    });

    it("returns existing issue without updating when assignment is a no-op", async () => {
      const existing = makeIssue({ assignedToId: "user-2" });
      resolves(mockGetIssueById, existing);
      resolves(mockGetUserWorkspaceMembershipFromIds, { role: "member" });

      const result = await assignIssueService(
        ISSUE_ID,
        WS,
        "user-2",
        "user-1",
        "admin",
      );

      expect(result).toEqual(existing);
      expect(mockUpdateIssueAssignee).not.toHaveBeenCalled();
    });

    it("throws 403 AppError when user is not allowed to perform assignment", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: "other-user" }));
      resolves(mockGetUserWorkspaceMembershipFromIds, { role: "member" });

      const err = await getError(() =>
        assignIssueService(ISSUE_ID, WS, "user-2", "user-1", "member"),
      );

      expect(err.statusCode).toBe(403);
      expect(err.message).toBe(
        "You don't have permission to perform this action",
      );
      expect(mockUpdateIssueAssignee).not.toHaveBeenCalled();
    });

    it("throws 409 AppError when optimistic update returns null", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockGetUserWorkspaceMembershipFromIds, { role: "member" });
      resolves(mockUpdateIssueAssignee, null);

      const err = await getError(() =>
        assignIssueService(ISSUE_ID, WS, "user-2", "user-1", "admin"),
      );

      expect(err.statusCode).toBe(409);
      expect(err.message).toBe("This issue was just changed, please retry");
    });

    it("assigns issue and returns updated issue when allowed", async () => {
      const updated = makeIssue({ assignedToId: "user-2" });
      resolves(mockGetIssueById, makeIssue());
      resolves(mockGetUserWorkspaceMembershipFromIds, { role: "member" });
      resolves(mockUpdateIssueAssignee, updated);

      const result = await assignIssueService(
        ISSUE_ID,
        WS,
        "user-2",
        "user-1",
        "admin",
      );

      // second arg is the expected current value, third is the new assignee
      expect(mockUpdateIssueAssignee).toHaveBeenCalledWith(
        ISSUE_ID,
        null,
        "user-2",
      );
      expect(result).toEqual(updated);
    });

    it("unassigns issue when assignToId is null and user is allowed", async () => {
      const updated = makeIssue({ assignedToId: null });
      resolves(
        mockGetIssueById,
        makeIssue({ assignedToId: "user-1", createdById: "other-user" }),
      );
      resolves(mockUpdateIssueAssignee, updated);

      const result = await assignIssueService(
        ISSUE_ID,
        WS,
        null,
        "user-1",
        "member",
      );

      expect(mockGetUserWorkspaceMembershipFromIds).not.toHaveBeenCalled();
      expect(mockUpdateIssueAssignee).toHaveBeenCalledWith(
        ISSUE_ID,
        "user-1",
        null,
      );
      expect(result).toEqual(updated);
    });
  });

  describe("updateIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, null);

      const err = await getError(() =>
        updateIssueService(ISSUE_ID, WS, "user-1", "admin", "New title"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockUpdateIssue).not.toHaveBeenCalled();
    });

    it("throws 403 AppError when member is not the creator", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: "other-user" }));

      const err = await getError(() =>
        updateIssueService(ISSUE_ID, WS, "user-1", "member", "New title"),
      );

      expect(err.statusCode).toBe(403);
      expect(err.message).toBe(NOT_AUTHORIZED);
      expect(mockUpdateIssue).not.toHaveBeenCalled();
    });

    it("returns existing issue without updating when values are unchanged", async () => {
      const existing = makeIssue({ title: "Same", description: "Desc" });
      resolves(mockGetIssueById, existing);

      const result = await updateIssueService(
        ISSUE_ID,
        WS,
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
      resolves(mockGetIssueById, makeIssue({ title: "Old" }));
      resolves(mockUpdateIssue, null);

      const err = await getError(() =>
        updateIssueService(ISSUE_ID, WS, "user-1", "member", "New"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Issue you are trying to update does not exists",
      );
    });

    it("lets a member update their own issue", async () => {
      const updated = makeIssue({ title: "New" });
      resolves(mockGetIssueById, makeIssue({ title: "Old" }));
      resolves(mockUpdateIssue, updated);

      const result = await updateIssueService(
        ISSUE_ID,
        WS,
        "user-1",
        "member",
        "New",
      );

      expect(result).toEqual(updated);
    });

    it("updates and returns issue when an admin edits someone else's issue", async () => {
      const updated = makeIssue({ title: "New" });
      resolves(
        mockGetIssueById,
        makeIssue({ title: "Old", createdById: "other-user" }),
      );
      resolves(mockUpdateIssue, updated);

      const result = await updateIssueService(
        ISSUE_ID,
        WS,
        "admin-1",
        "admin",
        "New",
      );

      expect(mockUpdateIssue).toHaveBeenCalledWith(ISSUE_ID, {
        title: "New",
        description: undefined,
        deadline: undefined,
      });
      expect(result).toEqual(updated);
    });
  });

  describe("moveIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, null);

      const err = await getError(() =>
        moveIssueService(ISSUE_ID, WS, "user-1", "admin", "sec-2", null, null),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockMoveIssue).not.toHaveBeenCalled();
    });

    it("throws 403 AppError when member is not the creator", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: "other-user" }));

      const err = await getError(() =>
        moveIssueService(ISSUE_ID, WS, "user-1", "member", "sec-2", null, null),
      );

      expect(err.statusCode).toBe(403);
      expect(err.message).toBe(NOT_AUTHORIZED);
      expect(mockMoveIssue).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when section is not found", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockMoveIssue, null);

      const err = await getError(() =>
        moveIssueService(ISSUE_ID, WS, "user-1", "member", "sec-2", null, null),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Section not found");
    });

    it("throws AppError with repository error when move fails", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockMoveIssue, {
        ok: false,
        message: "Invalid neighbor issue",
        status: 400,
      });

      const err = await getError(() =>
        moveIssueService(
          ISSUE_ID,
          WS,
          "user-1",
          "member",
          "sec-2",
          "bad-id",
          null,
        ),
      );

      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("Invalid neighbor issue");
    });

    it("returns moved issue data when move succeeds", async () => {
      const movedData = makeIssue({ position: "b0" });
      resolves(mockGetIssueById, makeIssue());
      resolves(mockMoveIssue, { ok: true, data: movedData });

      const result = await moveIssueService(
        ISSUE_ID,
        WS,
        "user-1",
        "member",
        "sec-2",
        null,
        "issue-2",
      );

      expect(mockMoveIssue).toHaveBeenCalledWith(
        ISSUE_ID,
        WS,
        "sec-2",
        null,
        "issue-2",
      );
      expect(result).toEqual(movedData);
    });
  });

  describe("getIssueCommentsService", () => {
    it("passes limit, issue, workspace and cursor through to the repository", async () => {
      const page = { comments: [], nextCursor: null };
      resolves(mockGetIssueComments, page);

      const result = await getIssueCommentsService(
        10,
        ISSUE_ID,
        WS,
        "cursor-1",
      );

      expect(mockGetIssueComments).toHaveBeenCalledWith(
        10,
        ISSUE_ID,
        WS,
        "cursor-1",
      );
      expect(result).toEqual(page);
    });

    it("works without a cursor", async () => {
      const page = { comments: [], nextCursor: null };
      resolves(mockGetIssueComments, page);

      const result = await getIssueCommentsService(10, ISSUE_ID, WS);

      expect(mockGetIssueComments).toHaveBeenCalledWith(
        10,
        ISSUE_ID,
        WS,
        undefined,
      );
      expect(result).toEqual(page);
    });
  });

  describe("deleteIssueService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, null);

      const err = await getError(() =>
        deleteIssueService(ISSUE_ID, WS, "user-1", "admin"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockDeleteIssue).not.toHaveBeenCalled();
    });

    it("throws 403 AppError when member is not the creator", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: "other-user" }));

      const err = await getError(() =>
        deleteIssueService(ISSUE_ID, WS, "user-1", "member"),
      );

      expect(err.statusCode).toBe(403);
      expect(err.message).toBe(NOT_AUTHORIZED);
      expect(mockDeleteIssue).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when deleteIssue returns null", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockDeleteIssue, null);

      const err = await getError(() =>
        deleteIssueService(ISSUE_ID, WS, "user-1", "member"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Issue you are trying to delete does not exists",
      );
    });

    it("lets a member delete their own issue", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockDeleteIssue, makeIssue());

      await expect(
        deleteIssueService(ISSUE_ID, WS, "user-1", "member"),
      ).resolves.toBeUndefined();
      expect(mockDeleteIssue).toHaveBeenCalledWith(ISSUE_ID, WS);
    });

    it("resolves when issue is deleted by an authorized non-creator", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: "other-user" }));
      resolves(mockDeleteIssue, makeIssue());

      await expect(
        deleteIssueService(ISSUE_ID, WS, "owner-1", "owner"),
      ).resolves.toBeUndefined();
      expect(mockDeleteIssue).toHaveBeenCalledWith(ISSUE_ID, WS);
    });
  });
});
