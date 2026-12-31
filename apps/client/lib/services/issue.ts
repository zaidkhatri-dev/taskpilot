"use client";

import { clientConfig } from "@/client-config";
import { ApiError, parseClientApiResponse } from "@/lib/utils/network";
import type {
  AssignIssueResponse,
  GetIssueResponse,
  MoveIssueResponse,
} from "@repo/shared/contracts/response/issue";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export type AssignIssuePayload =
  | { action: "assign"; assignToId: string }
  | { action: "unassign"; assignToId: null };

export async function getIssue(workspaceId: string, issueId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/issues/${issueId}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<GetIssueResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later.", { cause: error });
  }
}

export async function deleteIssue(workspaceId: string, issueId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/issues/${issueId}`,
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

export async function assignIssue(
  workspaceId: string,
  issueId: string,
  payload: AssignIssuePayload,
) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/issues/${issueId}/assignment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<AssignIssueResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later.", { cause: error });
  }
}

export async function moveIssue(
  workspaceId: string,
  issueId: string,
  sectionId: string,
  beforeIssueId: string | null,
  afterIssueId: string | null,
) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/issues/${issueId}/move`,
      {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sectionId,
          beforeIssueId,
          afterIssueId,
        }),
      },
    );

    return await parseClientApiResponse<MoveIssueResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later.", { cause: error });
  }
}
