"use client";

import { clientConfig } from "@repo/config/client";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export const deleteSection = async (workspaceId: string, sectionId: string) => {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/sections/${sectionId}`,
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

export const moveSection = async (
  workspaceId: string,
  sectionId: string,
  beforeSectionId: string | null,
  afterSectionId: string | null,
) => {
  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${workspaceId}/sections/${sectionId}/move`,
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

    const result: EmptyResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error("Network error, please try again later.");
  }
};
