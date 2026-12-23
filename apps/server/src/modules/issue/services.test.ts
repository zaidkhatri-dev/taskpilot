import { describe, test, expect, mock, beforeEach } from "bun:test";
import type { CreateIssueParams } from "@app-types/issue.js";
import {
  expectAppError,
  resetMocks,
  resolves,
} from "@/utils/test/services-test-utils.js";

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

const actualMembershipRepo = await import("@/modules/membership/repository.js");

void mock.module("@/modules/membership/repository.js", () => ({
  ...actualMembershipRepo,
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

const WS = "ws-1";
const ISSUE_ID = "issue-1";
const USER_ID = "user-1";
const OTHER_USER_ID = "other-user";
const ASSIGNEE_ID = "user-2";
const SECTION_ID = "sec-1";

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
    resetMocks(...allMocks);
  });

  describe("createIssueService", () => {
    const baseParams: CreateIssueParams = {
      workspaceId: WS,
      sectionId: SECTION_ID,
      title: "Fix bug",
      deadline: null,
      description: null,
      assignedToId: null,
      createdById: USER_ID,
    };

    test("throws 400 AppError when assignedToId is not a member of the workspace", async () => {
      resolves(mockGetUserWorkspaceMembershipFromIds, undefined);

      await expectAppError(
        () => createIssueService({ ...baseParams, assignedToId: ASSIGNEE_ID }),
        400,
        "User is not a member of this workspace",
      );
      expect(mockCreateIssue).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when section is not found", async () => {
      resolves(mockCreateIssue, null);

      await expectAppError(
        () => createIssueService(baseParams),
        404,
        "Section not found",
      );
    });

    test("skips the membership check when no assignee is given", async () => {
      const created = makeIssue();
      resolves(mockCreateIssue, created);

      const result = await createIssueService(baseParams);

      expect(mockGetUserWorkspaceMembershipFromIds).not.toHaveBeenCalled();
      expect(mockCreateIssue).toHaveBeenCalledWith(baseParams);
      expect(result).toEqual(created);
    });

    test("creates and returns issue when assigned user is a workspace member", async () => {
      const created = makeIssue({ assignedToId: "user-2" });
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: ASSIGNEE_ID,
        workspaceId: WS,
        role: "member",
      });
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
    test("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssue, undefined);

      await expectAppError(
        () => getIssueService(ISSUE_ID, WS),
        404,
        "Issue not found",
      );
      expect(mockGetIssue).toHaveBeenCalledWith(ISSUE_ID, WS);
    });

    test("returns issue when found", async () => {
      const issue = makeGetIssueResult();
      resolves(mockGetIssue, issue);

      const result = await getIssueService(ISSUE_ID, WS);

      expect(mockGetIssue).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(result).toEqual(issue);
    });
  });

  describe("assignIssueService", () => {
    test("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, undefined);

      await expectAppError(
        () => assignIssueService(ISSUE_ID, WS, ASSIGNEE_ID, USER_ID, "admin"),
        404,
        "Issue not found",
      );
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockGetUserWorkspaceMembershipFromIds).not.toHaveBeenCalled();
    });

    test("throws 400 AppError when assigned user is not a workspace member", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockGetUserWorkspaceMembershipFromIds, undefined);

      await expectAppError(
        () => assignIssueService(ISSUE_ID, WS, ASSIGNEE_ID, USER_ID, "admin"),
        400,
        "Assigned user is not a member of this workspace",
      );
      expect(mockGetUserWorkspaceMembershipFromIds).toHaveBeenCalledWith(
        WS,
        ASSIGNEE_ID,
      );
      expect(mockUpdateIssueAssignee).not.toHaveBeenCalled();
    });

    test("returns existing issue without updating when assignment is a no-op", async () => {
      const existing = makeIssue({ assignedToId: "user-2" });
      resolves(mockGetIssueById, existing);
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: ASSIGNEE_ID,
        workspaceId: WS,
        role: "member",
      });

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

    test("throws 403 AppError when user is not allowed to perform assignment", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: OTHER_USER_ID }));
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: ASSIGNEE_ID,
        workspaceId: WS,
        role: "member",
      });

      await expectAppError(
        () => assignIssueService(ISSUE_ID, WS, ASSIGNEE_ID, USER_ID, "member"),
        403,
        "You don't have permission to perform this action",
      );
      expect(mockUpdateIssueAssignee).not.toHaveBeenCalled();
    });

    test("throws 409 AppError when optimistic update returns null", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: ASSIGNEE_ID,
        workspaceId: WS,
        role: "member",
      });
      resolves(mockUpdateIssueAssignee, undefined);

      await expectAppError(
        () => assignIssueService(ISSUE_ID, WS, ASSIGNEE_ID, USER_ID, "admin"),
        409,
        "This issue was just changed, please retry",
      );
    });

    test("assigns issue and returns updated issue when allowed", async () => {
      const updated = makeIssue({ assignedToId: "user-2" });
      resolves(mockGetIssueById, makeIssue());
      resolves(mockGetUserWorkspaceMembershipFromIds, {
        userId: ASSIGNEE_ID,
        workspaceId: WS,
        role: "member",
      });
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

    test("unassigns issue when assignToId is null and user is allowed", async () => {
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
    test("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, undefined);

      await expectAppError(
        () => updateIssueService(ISSUE_ID, WS, USER_ID, "admin", "New title"),
        404,
        "Issue not found",
      );
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockUpdateIssue).not.toHaveBeenCalled();
    });

    test("throws 403 AppError when member is not the creator", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: OTHER_USER_ID }));

      await expectAppError(
        () => updateIssueService(ISSUE_ID, WS, USER_ID, "member", "New title"),
        403,
        NOT_AUTHORIZED,
      );
      expect(mockUpdateIssue).not.toHaveBeenCalled();
    });

    test("returns existing issue without updating when values are unchanged", async () => {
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

    test("throws 404 AppError when updateIssue returns null", async () => {
      resolves(mockGetIssueById, makeIssue({ title: "Old" }));
      resolves(mockUpdateIssue, undefined);

      await expectAppError(
        () => updateIssueService(ISSUE_ID, WS, USER_ID, "member", "New"),
        404,
        "Issue you are trying to update does not exists",
      );
    });

    test("lets a member update their own issue", async () => {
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

    test("updates and returns issue when an admin edits someone else's issue", async () => {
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
    test("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, undefined);

      await expectAppError(
        () =>
          moveIssueService(ISSUE_ID, WS, USER_ID, "admin", "sec-2", null, null),
        404,
        "Issue not found",
      );
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockMoveIssue).not.toHaveBeenCalled();
    });

    test("throws 403 AppError when member is not the creator", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: OTHER_USER_ID }));

      await expectAppError(
        () =>
          moveIssueService(
            ISSUE_ID,
            WS,
            USER_ID,
            "member",
            "sec-2",
            null,
            null,
          ),
        403,
        NOT_AUTHORIZED,
      );
      expect(mockMoveIssue).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when section is not found", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockMoveIssue, {
        ok: false,
        status: 404,
        message: "Section not found",
      });

      await expectAppError(
        () =>
          moveIssueService(
            ISSUE_ID,
            WS,
            USER_ID,
            "member",
            "sec-2",
            null,
            null,
          ),
        404,
        "Section not found",
      );
    });

    test("throws AppError with repository error when move fails", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockMoveIssue, {
        ok: false,
        message: "Invalid neighbor issue",
        status: 400,
      });

      await expectAppError(
        () =>
          moveIssueService(
            ISSUE_ID,
            WS,
            USER_ID,
            "member",
            "sec-2",
            "bad-id",
            null,
          ),
        400,
        "Invalid neighbor issue",
      );
    });

    test("returns moved issue data when move succeeds", async () => {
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
    test("passes limit, issue, workspace and cursor through to the repository", async () => {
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

    test("works without a cursor", async () => {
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
    test("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, undefined);

      await expectAppError(
        () => deleteIssueService(ISSUE_ID, WS, USER_ID, "admin"),
        404,
        "Issue not found",
      );
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockDeleteIssue).not.toHaveBeenCalled();
    });

    test("throws 403 AppError when member is not the creator", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: OTHER_USER_ID }));

      await expectAppError(
        () => deleteIssueService(ISSUE_ID, WS, USER_ID, "member"),
        403,
        NOT_AUTHORIZED,
      );
      expect(mockDeleteIssue).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when deleteIssue returns null", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockDeleteIssue, undefined);

      await expectAppError(
        () => deleteIssueService(ISSUE_ID, WS, USER_ID, "member"),
        404,
        "Issue you are trying to delete does not exists",
      );
    });

    test("lets a member delete their own issue", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockDeleteIssue, { id: ISSUE_ID });

      await expect(
        deleteIssueService(ISSUE_ID, WS, "user-1", "member"),
      ).resolves.toBeUndefined();
      expect(mockDeleteIssue).toHaveBeenCalledWith(ISSUE_ID, WS);
    });

    test("resolves when issue is deleted by an authorized non-creator", async () => {
      resolves(mockGetIssueById, makeIssue({ createdById: "other-user" }));
      resolves(mockDeleteIssue, { id: ISSUE_ID });

      await expect(
        deleteIssueService(ISSUE_ID, WS, "owner-1", "owner"),
      ).resolves.toBeUndefined();
      expect(mockDeleteIssue).toHaveBeenCalledWith(ISSUE_ID, WS);
    });
  });
});
