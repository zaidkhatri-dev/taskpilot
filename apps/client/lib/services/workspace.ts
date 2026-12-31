"use client";

import { clientConfig } from "@/client-config";
import { ApiError, parseClientApiResponse } from "@/lib/utils/network";
import type {
  GetMyWorkspacesResponse,
  GetWorkspaceAllUsersResponse,
  GetWorkspaceUsersResponse,
} from "@repo/shared/contracts/response/workspace";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";
import { GetWorkspaceUsersParams } from "@/types/user";

export async function getMyWorkspaces() {
  try {
    const response = await fetch(`${clientConfig.API_PROXY_URL}/workspaces`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    return await parseClientApiResponse<GetMyWorkspacesResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function leaveWorkspace(workspaceId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/leave`,
      {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<EmptyResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function getWorkspaceUsers(
  workspaceId: string,
  params?: GetWorkspaceUsersParams,
) {
  try {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.name) searchParams.set("name", params.name);

    const query = searchParams.toString();
    const url = `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/users${query ? `?${query}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    return await parseClientApiResponse<GetWorkspaceUsersResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function getWorkspaceAllUsers(workspaceId: string, name?: string) {
  try {
    const searchParams = new URLSearchParams();
    if (name) searchParams.set("name", name);

    const query = searchParams.toString();
    const url = `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/all-users${query ? `?${query}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    return await parseClientApiResponse<GetWorkspaceAllUsersResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function processWorkspaceInvitation(
  workspaceId: string,
  accepted: boolean,
) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/invitations`,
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

    return await parseClientApiResponse<EmptyResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function deleteWorkspace(workspaceId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}`,
      {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<EmptyResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function removeWorkspaceUser(workspaceId: string, userId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/remove`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
        credentials: "include",
        cache: "no-store",
      },
    );
    return await parseClientApiResponse<EmptyResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function changeWorkspaceUserRole(
  workspaceId: string,
  userId: string,
  role: "admin" | "member",
) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/change-role`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
        credentials: "include",
        cache: "no-store",
      },
    );
    return await parseClientApiResponse<EmptyResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function transferWorkspaceOwnership(
  workspaceId: string,
  userId: string,
) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/transfer`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
        credentials: "include",
        cache: "no-store",
      },
    );
    return await parseClientApiResponse<EmptyResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}
