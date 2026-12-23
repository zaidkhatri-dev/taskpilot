import { describe, test, expect, mock, beforeEach } from "bun:test";
import {
  expectAppError,
  resetMocks,
  resolves,
} from "@/utils/test/services-test-utils.js";

const mockAddComment = mock();
const mockDeleteComment = mock();
const mockGetCommentById = mock();
const mockGetIssueById = mock();
const mockUpdateComment = mock();

const allMocks = [
  mockAddComment,
  mockDeleteComment,
  mockGetCommentById,
  mockGetIssueById,
  mockUpdateComment,
];

void mock.module("./repository.js", () => ({
  addComment: mockAddComment,
  deleteComment: mockDeleteComment,
  getCommentById: mockGetCommentById,
  getIssueById: mockGetIssueById,
  updateComment: mockUpdateComment,
}));

const { addCommentService, updateCommentService, deleteCommentService } =
  await import("./services.js");

// ---------- helpers & fixtures ----------

const WS = "ws-1";
const ISSUE_ID = "issue-1";
const COMMENT_ID = "comment-1";
const USER_ID = "user-1";
const NOT_AUTHORIZED = "You are not authorized to perform this action";
const UPDATE_NOT_FOUND = "Comment you are trying to update does not exist";
const DELETE_NOT_FOUND = "Comment you are trying to delete does not exist";

const makeComment = (
  overrides: Partial<{
    id: string;
    content: string;
    commentedById: string | null;
  }> = {},
) => ({
  id: COMMENT_ID,
  content: "Original",
  commentedById: USER_ID,
  ...overrides,
});

const makeIssue = () => ({ id: ISSUE_ID }) as never;

// ---------- tests ----------

describe("comment services", () => {
  beforeEach(() => {
    resetMocks(...allMocks);
  });

  describe("addCommentService", () => {
    test("throws 404 AppError when issue is not found", async () => {
      resolves(mockGetIssueById, undefined);

      await expectAppError(
        () => addCommentService(ISSUE_ID, "Hello", USER_ID, WS),
        404,
        "Issue not found",
      );
      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockAddComment).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when addComment returns null", async () => {
      resolves(mockGetIssueById, makeIssue());
      resolves(mockAddComment, undefined);

      await expectAppError(
        () => addCommentService(ISSUE_ID, "Hello", USER_ID, WS),
        404,
        "Issue not found",
      );
      expect(mockAddComment).toHaveBeenCalledWith(ISSUE_ID, "Hello", USER_ID);
    });

    test("creates and returns comment when issue exists", async () => {
      const comment = makeComment({ content: "Hello" });
      resolves(mockGetIssueById, makeIssue());
      resolves(mockAddComment, comment);

      const result = await addCommentService(ISSUE_ID, "Hello", USER_ID, WS);

      expect(mockGetIssueById).toHaveBeenCalledWith(ISSUE_ID, WS);
      expect(mockAddComment).toHaveBeenCalledWith(ISSUE_ID, "Hello", USER_ID);
      expect(result).toEqual(comment);
    });
  });

  describe("updateCommentService", () => {
    test("throws 404 AppError when comment does not exist", async () => {
      resolves(mockGetCommentById, undefined);

      await expectAppError(
        () => updateCommentService(COMMENT_ID, "Updated", USER_ID, WS),
        404,
        UPDATE_NOT_FOUND,
      );
      expect(mockGetCommentById).toHaveBeenCalledWith(COMMENT_ID, WS);
      expect(mockUpdateComment).not.toHaveBeenCalled();
    });

    test("throws 403 AppError when user is not the comment author", async () => {
      resolves(
        mockGetCommentById,
        makeComment({ commentedById: "other-user" }),
      );

      await expectAppError(
        () => updateCommentService(COMMENT_ID, "Updated", USER_ID, WS),
        403,
        NOT_AUTHORIZED,
      );
      expect(mockUpdateComment).not.toHaveBeenCalled();
    });

    test("returns existing comment without updating when content is unchanged", async () => {
      const existing = makeComment({ content: "Same" });
      resolves(mockGetCommentById, existing);

      const result = await updateCommentService(
        COMMENT_ID,
        "Same",
        USER_ID,
        WS,
      );

      expect(mockGetCommentById).toHaveBeenCalledWith(COMMENT_ID, WS);
      expect(result).toEqual(existing);
      expect(mockUpdateComment).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when updateComment returns null", async () => {
      resolves(mockGetCommentById, makeComment({ content: "Old" }));
      resolves(mockUpdateComment, undefined);

      await expectAppError(
        () => updateCommentService(COMMENT_ID, "New", USER_ID, WS),
        404,
        UPDATE_NOT_FOUND,
      );
    });

    test("updates and returns comment when authorized and changed", async () => {
      const updated = makeComment({ content: "New" });
      resolves(mockGetCommentById, makeComment({ content: "Old" }));
      resolves(mockUpdateComment, updated);

      const result = await updateCommentService(COMMENT_ID, "New", USER_ID, WS);

      expect(mockUpdateComment).toHaveBeenCalledWith(COMMENT_ID, "New", WS);
      expect(result).toEqual(updated);
    });
  });

  describe("deleteCommentService", () => {
    test("throws 404 AppError when comment does not exist", async () => {
      resolves(mockGetCommentById, undefined);

      await expectAppError(
        () => deleteCommentService(COMMENT_ID, USER_ID, "member", WS),
        404,
        DELETE_NOT_FOUND,
      );
      expect(mockGetCommentById).toHaveBeenCalledWith(COMMENT_ID, WS);
      expect(mockDeleteComment).not.toHaveBeenCalled();
    });

    test("throws 403 AppError when member tries to delete another user's comment", async () => {
      resolves(
        mockGetCommentById,
        makeComment({ commentedById: "other-user" }),
      );

      await expectAppError(
        () => deleteCommentService(COMMENT_ID, USER_ID, "member", WS),
        403,
        NOT_AUTHORIZED,
      );
      expect(mockDeleteComment).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when deleteComment returns null", async () => {
      resolves(mockGetCommentById, makeComment());
      resolves(mockDeleteComment, undefined);

      await expectAppError(
        () => deleteCommentService(COMMENT_ID, USER_ID, "member", WS),
        404,
        DELETE_NOT_FOUND,
      );
    });

    test("lets a member delete their own comment", async () => {
      resolves(mockGetCommentById, makeComment());
      resolves(mockDeleteComment, { id: COMMENT_ID });

      await expect(
        deleteCommentService(COMMENT_ID, USER_ID, "member", WS),
      ).resolves.toBeUndefined();
      expect(mockDeleteComment).toHaveBeenCalledWith(COMMENT_ID, WS);
    });

    test("deletes comment when user is authorized", async () => {
      resolves(
        mockGetCommentById,
        makeComment({ commentedById: "other-user" }),
      );
      resolves(mockDeleteComment, { id: COMMENT_ID });

      await expect(
        deleteCommentService(COMMENT_ID, "admin-1", "admin", WS),
      ).resolves.toBeUndefined();
      expect(mockDeleteComment).toHaveBeenCalledWith(COMMENT_ID, WS);
    });
  });
});
