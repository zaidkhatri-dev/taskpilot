"use client";

import { clientConfig } from "@repo/config/client";
import type {
  GetMyWorkspacesResponse,
  GetWorkspaceAllUsersResponse,
  GetWorkspaceUsersResponse,
} from "@repo/shared/contracts/response/workspace";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export async function getMyWorkspaces() {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: GetMyWorkspacesResponse = await response.json();
    return result;
  } catch {
    throw new Error("Network error, please try again later.");
  }
}

export async function leaveWorkspace(workspaceId: string) {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/leave`,
      {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: EmptyResponse = await response.json();
    return result;
  } catch {
    throw new Error("Network error, please try again later.");
  }
}

export interface GetWorkspaceUsersParams {
  status?: "accepted" | "pending";
  page?: number;
  limit?: number;
  name?: string;
}

export async function getWorkspaceUsers(workspaceId: string, params?: GetWorkspaceUsersParams) {
  try {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.name) searchParams.set("name", params.name);

    const query = searchParams.toString();
    const url = `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/users${query ? `?${query}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const result: GetWorkspaceUsersResponse = await response.json();
    return result;
  } catch {
    throw new Error("Network error, please try again later.");
  }
}

export async function getWorkspaceAllUsers(workspaceId: string, name?: string) {
  try {
    const searchParams = new URLSearchParams();
    if (name) searchParams.set("name", name);

    const query = searchParams.toString();
    const url = `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/all-users${query ? `?${query}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const result: GetWorkspaceAllUsersResponse = await response.json();
    return result;
  } catch {
    throw new Error("Network error, please try again later.");
  }
}

export async function processWorkspaceInvitation(workspaceId: string, accepted: boolean) {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/invitations`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accepted,
        }),
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: EmptyResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.");
  }
}

export async function deleteWorkspace(workspaceId: string) {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}`,
      {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: EmptyResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.");
  }
}

export async function removeWorkspaceUser(workspaceId: string, userId: string) {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/remove`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
        credentials: "include",
        cache: "no-store",
      },
    );
    return (await response.json()) as EmptyResponse;
  } catch {
    throw new Error("Network error, please try again later.");
  }
}

export async function changeWorkspaceUserRole(workspaceId: string, userId: string, role: "admin" | "member") {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/change-role`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
        credentials: "include",
        cache: "no-store",
      },
    );
    return (await response.json()) as EmptyResponse;
  } catch {
    throw new Error("Network error, please try again later.");
  }
}

export async function transferWorkspaceOwnership(workspaceId: string, userId: string) {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/transfer`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
        credentials: "include",
        cache: "no-store",
      },
    );
    return (await response.json()) as EmptyResponse;
  } catch {
    throw new Error("Network error, please try again later.");
  }
}
