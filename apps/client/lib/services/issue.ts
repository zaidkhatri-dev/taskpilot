"use client";

import { clientConfig } from "@repo/config/client";
import type {
  AssignIssueResponse,
  GetIssueResponse,
  MoveIssueResponse,
} from "@repo/shared/contracts/response/issue";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export type AssignIssuePayload =
  | { action: "assign"; assignToId: string }
  | { action: "unassign"; assignToId: null };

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

    const result: EmptyResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.", { cause: error });
  }
};

export const assignIssue = async (
  workspaceId: string,
  issueId: string,
  payload: AssignIssuePayload,
) => {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/issues/${issueId}/assignment`,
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

    const result: AssignIssueResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.", { cause: error });
  }
};

export const moveIssue = async (
  workspaceId: string,
  issueId: string,
  sectionId: string,
  beforeIssueId: string | null,
  afterIssueId: string | null,
) => {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/issues/${issueId}/move`,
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

    const result: MoveIssueResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.", { cause: error });
  }
};
