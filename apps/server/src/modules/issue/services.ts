import { getUserWorkspaceMembershipFromIds } from "@/modules/membership/repository.js";
import type { CreateIssueParams } from "@/types/issue.js";
import {
  createIssue,
  getIssue,
  getIssueById,
  updateIssueAssignee,
} from "./repository.js";
import { AppError } from "@/errors/app-error.js";
import {
  resolveAssignmentScenario,
  canPerformAssignment,
} from "@repo/shared/utility/issue";
import { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";

export const createIssueService = async (params: CreateIssueParams) => {
  const { assignedToId, workspaceId } = params;
  if (assignedToId) {
    const membership = await getUserWorkspaceMembershipFromIds(
      workspaceId,
      assignedToId,
    );

    if (!membership) {
      throw new Error("User is not a member of this workspace");
    }
  }

  const result = await createIssue(params);
  if (!result) {
    throw new AppError("Section not found", 404);
  }
  return {
    ...result,
    deadline: result.deadline?.toISOString() ?? null,
  };
};

export const getIssueService = async (issueId: string, workspaceId: string) => {
  const issue = await getIssue(issueId, workspaceId);

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  return {
    ...issue,
    deadline: issue.deadline?.toISOString() ?? null,
  };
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
