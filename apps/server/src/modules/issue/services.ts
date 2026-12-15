import { getUserWorkspaceMembershipFromIds } from "@/modules/membership/repository.js";
import type { CreateIssueParams } from "@app-types/issue.js";
import {
  createIssue,
  getIssue,
  getIssueById,
  updateIssue,
  updateIssueAssignee,
  moveIssue,
  deleteIssue,
  getIssueComments,
} from "./repository.js";
import { AppError } from "@/errors/app-error/app-error.js";
import {
  resolveAssignmentScenario,
  canPerformAssignment,
  canModifyIssue,
} from "@repo/shared/utility/issue";
import { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";
import { isUnchanged } from "@/utils/miscellaneous/miscellaneous.js";

export const createIssueService = async (params: CreateIssueParams) => {
  const { assignedToId, workspaceId } = params;
  if (assignedToId) {
    const membership = await getUserWorkspaceMembershipFromIds(
      workspaceId,
      assignedToId,
    );

    if (!membership) {
      throw new AppError("User is not a member of this workspace", 400);
    }
  }

  const result = await createIssue(params);
  if (!result) {
    throw new AppError("Section not found", 404);
  }
  return result;
};

export const getIssueService = async (issueId: string, workspaceId: string) => {
  const issue = await getIssue(issueId, workspaceId);

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  return issue;
};

export const assignIssueService = async (
  issueId: string,
  workspaceId: string,
  assignToId: string | null,
  userId: string,
  userWorkspaceRole: WorkspaceMembershipRoles,
) => {
  const issue = await getIssueById(issueId, workspaceId);
  if (!issue) throw new AppError("Issue not found", 404);

  if (assignToId !== null) {
    const membership = await getUserWorkspaceMembershipFromIds(
      workspaceId,
      assignToId,
    );
    if (!membership) {
      throw new AppError(
        "Assigned user is not a member of this workspace",
        400,
      );
    }
  }

  const scenario = resolveAssignmentScenario(
    assignToId,
    userId,
    issue.assignedToId,
  );
  if (!scenario) return issue; // no-op

  const allowed = canPerformAssignment(userWorkspaceRole, scenario, {
    isCreator: issue.createdById === userId,
    isAssignee: issue.assignedToId === userId,
  });
  if (!allowed) {
    throw new AppError("You don't have permission to perform this action", 403);
  }

  const updated = await updateIssueAssignee(
    issueId,
    issue.assignedToId, // expected current value
    assignToId,
  );
  if (!updated) {
    throw new AppError("This issue was just changed, please retry", 409);
  }

  return updated;
};

export const updateIssueService = async (
  issueId: string,
  workspaceId: string,
  userId: string,
  role: WorkspaceMembershipRoles,
  title?: string,
  description?: string | null,
  deadline?: string | null,
) => {
  const existing = await getIssueById(issueId, workspaceId);
  if (!existing) throw new AppError("Issue not found", 404);

  const isCreator = existing.createdById === userId;
  if (!canModifyIssue(role, isCreator)) {
    throw new AppError("You are not authorized to perform this action", 403);
  }

  if (isUnchanged({ title, description, deadline }, existing)) {
    return existing;
  }

  const updated = await updateIssue(issueId, {
    title,
    description,
    deadline,
  });

  if (!updated) {
    throw new AppError("Issue you are trying to update does not exists", 404);
  }

  return updated;
};

export const moveIssueService = async (
  issueId: string,
  workspaceId: string,
  userId: string,
  role: WorkspaceMembershipRoles,
  sectionId: string,
  beforeIssueId: string | null,
  afterIssueId: string | null,
) => {
  const issue = await getIssueById(issueId, workspaceId);
  if (!issue) throw new AppError("Issue not found", 404);

  const isCreator = issue.createdById === userId;
  if (!canModifyIssue(role, isCreator)) {
    throw new AppError("You are not authorized to perform this action", 403);
  }

  const result = await moveIssue(
    issueId,
    workspaceId,
    sectionId,
    beforeIssueId,
    afterIssueId,
  );
  if (!result) {
    throw new AppError("Section not found", 404);
  }

  if (!result.ok) {
    throw new AppError(result.message, result.status);
  }

  return result.data;
};

export const getIssueCommentsService = async (
  limit: number,
  issueId: string,
  workspaceId: string,
  cursor?: string,
) => {
  return await getIssueComments(limit, issueId, workspaceId, cursor);
};

export const deleteIssueService = async (
  issueId: string,
  workspaceId: string,
  userId: string,
  role: WorkspaceMembershipRoles,
) => {
  const issue = await getIssueById(issueId, workspaceId);
  if (!issue) throw new AppError("Issue not found", 404);

  const isCreator = issue.createdById === userId;
  if (!canModifyIssue(role, isCreator)) {
    throw new AppError("You are not authorized to perform this action", 403);
  }

  const deleted = await deleteIssue(issueId, workspaceId);
  if (!deleted) {
    throw new AppError("Issue you are trying to delete does not exists", 404);
  }
};
