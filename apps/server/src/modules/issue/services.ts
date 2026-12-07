import { getUserWorkspaceMembershipFromIds } from "@/modules/membership/repository.js";
import type { CreateIssueParams } from "@/types/issue.js";
import { createIssue, getIssue } from "./repository.js";
import { AppError } from "@/errors/app-error.js";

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
