"use client";

import { clientConfig } from "@/client-config";
import { ApiError, parseClientApiResponse } from "@/lib/utils/network";
import type { GetIssueCommentsResponse } from "@repo/shared/contracts/response/issue";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export async function getIssueComments(
  workspaceId: string,
  issueId: string,
  cursor?: string,
) {
  try {
    const params = new URLSearchParams();
    if (cursor) {
      params.set("cursor", cursor);
    }
    const query = params.toString();

    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/issues/${issueId}/comments${query ? `?${query}` : ""}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<GetIssueCommentsResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later.", { cause: error });
  }
}

export async function deleteComment(workspaceId: string, commentId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/comments/${commentId}`,
      {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<EmptyResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later.", { cause: error });
  }
}
