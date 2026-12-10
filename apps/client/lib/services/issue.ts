"use client";

import { clientConfig } from "@repo/config/client";
import type {
  DeleteIssueResponse,
  GetIssueResponse,
} from "@repo/shared/contracts/response/issue";

export const getIssue = async (workspaceId: string, issueId: string) => {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/issues/${issueId}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: GetIssueResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.", { cause: error });
  }
};

export const deleteIssue = async (workspaceId: string, issueId: string) => {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/issues/${issueId}`,
      {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: DeleteIssueResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.", { cause: error });
  }
};
