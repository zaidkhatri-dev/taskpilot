import { describe, it, expect, mock, beforeEach } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";

const mockAddComment = mock();
const mockDeleteComment = mock();
const mockGetCommentById = mock();
const mockGetIssueById = mock();
const mockUpdateComment = mock();

void mock.module("./repository.js", () => ({
  addComment: mockAddComment,
  deleteComment: mockDeleteComment,
  getCommentById: mockGetCommentById,
  getIssueById: mockGetIssueById,
  updateComment: mockUpdateComment,
}));

const { addCommentService, updateCommentService, deleteCommentService } =
  await import("./services.js");

const makeComment = (
  overrides: Partial<{
    id: string;
    content: string;
    commentedById: string | null;
  }> = {},
) => ({
  id: "comment-1",
  content: "Original",
  commentedById: "user-1",
  ...overrides,
});

const makeIssue = () => ({ id: "issue-1" }) as never;

const getError = async (fn: () => Promise<unknown>): Promise<AppError> => {
  try {
    await fn();
  } catch (e) {
    expect(e).toBeInstanceOf(AppError);
    return e as AppError;
  }
  throw new Error("Expected function to throw, but it resolved");
};

describe("comment services", () => {
  beforeEach(() => {
    mockAddComment.mockReset();
    mockDeleteComment.mockReset();
    mockGetCommentById.mockReset();
    mockGetIssueById.mockReset();
    mockUpdateComment.mockReset();
  });

  describe("addCommentService", () => {
    it("throws 404 AppError when issue is not found", async () => {
      mockGetIssueById.mockResolvedValue(null);

      const err = await getError(() =>
        addCommentService("issue-1", "Hello", "user-1", "ws-1"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
      expect(mockGetIssueById).toHaveBeenCalledWith("issue-1", "ws-1");
      expect(mockAddComment).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when addComment returns null", async () => {
      mockGetIssueById.mockResolvedValue(makeIssue());
      mockAddComment.mockResolvedValue(null);

      const err = await getError(() =>
        addCommentService("issue-1", "Hello", "user-1", "ws-1"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Issue not found");
      expect(mockAddComment).toHaveBeenCalledWith("issue-1", "Hello", "user-1");
    });

    it("creates and returns comment when issue exists", async () => {
      const comment = makeComment({ content: "Hello" });
      mockGetIssueById.mockResolvedValue(makeIssue());
      mockAddComment.mockResolvedValue(comment);

      const result = await addCommentService(
        "issue-1",
        "Hello",
        "user-1",
        "ws-1",
      );

      expect(mockGetIssueById).toHaveBeenCalledWith("issue-1", "ws-1");
      expect(mockAddComment).toHaveBeenCalledWith("issue-1", "Hello", "user-1");
      expect(result).toEqual(comment);
    });
  });

  describe("updateCommentService", () => {
    it("throws 404 AppError when comment does not exist", async () => {
      mockGetCommentById.mockResolvedValue(null);

      const err = await getError(() =>
        updateCommentService("comment-1", "Updated", "user-1", "ws-1"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Comment you are trying to update does not exist",
      );
      expect(mockGetCommentById).toHaveBeenCalledWith("comment-1", "ws-1");
      expect(mockUpdateComment).not.toHaveBeenCalled();
    });

    it("throws 403 AppError when user is not the comment author", async () => {
      mockGetCommentById.mockResolvedValue(
        makeComment({ commentedById: "other-user" }),
      );

      const err = await getError(() =>
        updateCommentService("comment-1", "Updated", "user-1", "ws-1"),
      );

      expect(err.statusCode).toBe(403);
      expect(err.message).toBe("You are not authorized to perform this action");
      expect(mockUpdateComment).not.toHaveBeenCalled();
    });

    it("returns existing comment without updating when content is unchanged", async () => {
      const existing = makeComment({ content: "Same" });
      mockGetCommentById.mockResolvedValue(existing);

      const result = await updateCommentService(
        "comment-1",
        "Same",
        "user-1",
        "ws-1",
      );

      expect(mockGetCommentById).toHaveBeenCalledWith("comment-1", "ws-1");
      expect(result).toEqual(existing);
      expect(mockUpdateComment).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when updateComment returns null", async () => {
      mockGetCommentById.mockResolvedValue(makeComment({ content: "Old" }));
      mockUpdateComment.mockResolvedValue(null);

      const err = await getError(() =>
        updateCommentService("comment-1", "New", "user-1", "ws-1"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Comment you are trying to update does not exist",
      );
    });

    it("updates and returns comment when authorized and changed", async () => {
      const updated = makeComment({ content: "New" });
      mockGetCommentById.mockResolvedValue(makeComment({ content: "Old" }));
      mockUpdateComment.mockResolvedValue(updated);

      const result = await updateCommentService(
        "comment-1",
        "New",
        "user-1",
        "ws-1",
      );

      expect(mockUpdateComment).toHaveBeenCalledWith(
        "comment-1",
        "New",
        "ws-1",
      );
      expect(result).toEqual(updated);
    });
  });

  describe("deleteCommentService", () => {
    it("throws 404 AppError when comment does not exist", async () => {
      mockGetCommentById.mockResolvedValue(null);

      const err = await getError(() =>
        deleteCommentService("comment-1", "user-1", "member", "ws-1"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Comment you are trying to delete does not exist",
      );
      expect(mockGetCommentById).toHaveBeenCalledWith("comment-1", "ws-1");
      expect(mockDeleteComment).not.toHaveBeenCalled();
    });

    it("throws 403 AppError when member tries to delete another user's comment", async () => {
      mockGetCommentById.mockResolvedValue(
        makeComment({ commentedById: "other-user" }),
      );

      const err = await getError(() =>
        deleteCommentService("comment-1", "user-1", "member", "ws-1"),
      );

      expect(err.statusCode).toBe(403);
      expect(err.message).toBe("You are not authorized to perform this action");
      expect(mockDeleteComment).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when deleteComment returns null", async () => {
      mockGetCommentById.mockResolvedValue(makeComment());
      mockDeleteComment.mockResolvedValue(null);

      const err = await getError(() =>
        deleteCommentService("comment-1", "user-1", "member", "ws-1"),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Comment you are trying to delete does not exist",
      );
    });

    it("lets a member delete their own comment", async () => {
      mockGetCommentById.mockResolvedValue(makeComment());
      mockDeleteComment.mockResolvedValue(makeComment());

      await expect(
        deleteCommentService("comment-1", "user-1", "member", "ws-1"),
      ).resolves.toBeUndefined();
      expect(mockDeleteComment).toHaveBeenCalledWith("comment-1", "ws-1");
    });

    it("deletes comment when user is authorized", async () => {
      mockGetCommentById.mockResolvedValue(
        makeComment({ commentedById: "other-user" }),
      );
      mockDeleteComment.mockResolvedValue(makeComment());

      await expect(
        deleteCommentService("comment-1", "admin-1", "admin", "ws-1"),
      ).resolves.toBeUndefined();
      expect(mockDeleteComment).toHaveBeenCalledWith("comment-1", "ws-1");
    });
  });
});
