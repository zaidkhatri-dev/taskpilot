"use client";

import { clientConfig } from "@repo/config/client";
import type {
  GetBoardsResponse,
  GetBoardResponse,
} from "@repo/shared/contracts/response/board";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export async function getBoard(workspaceId: string, boardId: string) {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/boards/${boardId}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: GetBoardResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.");
  }
}

export async function getBoards(workspaceId: string) {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/boards`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    const result: GetBoardsResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.");
  }
}

export const deleteBoard = async (workspaceId: string, boardId: string) => {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/boards/${boardId}`,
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
};
