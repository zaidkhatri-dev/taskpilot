import {
  addComment,
  deleteComment,
  getCommentById,
  getIssueById,
  updateComment,
} from "./repository.js";
import { AppError } from "@/errors/app-error/app-error.js";
import { isUnchanged } from "@/utils/miscellaneous/miscellaneous.js";
import type { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";
import {
  canUpdateComment,
  canDeleteComment,
} from "@repo/shared/utility/comment";

export const addCommentService = async (
  issueId: string,
  content: string,
  commentedById: string,
  workspaceId: string,
) => {
  const issue = await getIssueById(issueId, workspaceId);
  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  const comment = await addComment(issueId, content, commentedById);

  if (!comment) {
    throw new AppError("Issue not found", 404);
  }

  return comment;
};

export const updateCommentService = async (
  commentId: string,
  content: string,
  userId: string,
  workspaceId: string,
) => {
  const existing = await getCommentById(commentId, workspaceId);
  if (!existing) {
    throw new AppError("Comment you are trying to update does not exist", 404);
  }

  if (!canUpdateComment(existing.commentedById, userId)) {
    throw new AppError("You are not authorized to perform this action", 403);
  }

  if (isUnchanged({ content }, existing)) {
    return existing;
  }

  const updated = await updateComment(commentId, content, workspaceId);
  if (!updated) {
    throw new AppError("Comment you are trying to update does not exist", 404);
  }

  return updated;
};

export const deleteCommentService = async (
  commentId: string,
  userId: string,
  role: WorkspaceMembershipRoles,
  workspaceId: string,
) => {
  const existing = await getCommentById(commentId, workspaceId);
  if (!existing) {
    throw new AppError("Comment you are trying to delete does not exist", 404);
  }

  if (!canDeleteComment(existing.commentedById, userId, role)) {
    throw new AppError("You are not authorized to perform this action", 403);
  }

  const deleted = await deleteComment(commentId, workspaceId);
  if (!deleted) {
    throw new AppError("Comment you are trying to delete does not exist", 404);
  }
};
