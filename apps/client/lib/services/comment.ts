"use client";

import { clientConfig } from "@repo/config/client";
import type { GetIssueCommentsResponse } from "@repo/shared/contracts/response/issue";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export const getIssueComments = async (
  workspaceId: string,
  issueId: string,
  cursor?: string,
) => {
  try {
    const params = new URLSearchParams();
    if (cursor) {
      params.set("cursor", cursor);
    }
    const query = params.toString();

    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/issues/${issueId}/comments${query ? `?${query}` : ""}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: GetIssueCommentsResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.", { cause: error });
  }
};

export const deleteComment = async (workspaceId: string, commentId: string) => {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/comments/${commentId}`,
      {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: EmptyResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.", { cause: error });
  }
};
