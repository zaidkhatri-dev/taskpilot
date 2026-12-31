"use client";

import { clientConfig } from "@/client-config";
import { ApiError, parseClientApiResponse } from "@/lib/utils/network";
import type {
  GetBoardsResponse,
  GetBoardResponse,
} from "@repo/shared/contracts/response/board";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export async function getBoard(workspaceId: string, boardId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/boards/${boardId}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<GetBoardResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function getBoards(workspaceId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/boards`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<GetBoardsResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function deleteBoard(workspaceId: string, boardId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/boards/${boardId}`,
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
