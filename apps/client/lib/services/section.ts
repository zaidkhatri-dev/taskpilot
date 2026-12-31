"use client";

import { clientConfig } from "@/client-config";
import { ApiError, parseClientApiResponse } from "@/lib/utils/network";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export async function deleteSection(workspaceId: string, sectionId: string) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/sections/${sectionId}`,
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

export async function moveSection(
  workspaceId: string,
  sectionId: string,
  beforeSectionId: string | null,
  afterSectionId: string | null,
) {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/workspaces/${workspaceId}/sections/${sectionId}/move`,
      {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          beforeSectionId,
          afterSectionId,
        }),
      },
    );

    return await parseClientApiResponse<EmptyResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}
