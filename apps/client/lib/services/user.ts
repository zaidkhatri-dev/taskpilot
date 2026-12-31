"use client";

import { clientConfig } from "@/client-config";
import { ApiError, parseClientApiResponse } from "@/lib/utils/network";
import type {
  CheckUsernameAvailabilityResponse,
  GetMeResponse,
  GetWorkspaceInvitationsResponse,
} from "@repo/shared/contracts/response/user";

export async function getMe() {
  try {
    const response = await fetch(`${clientConfig.API_PROXY_URL}/users/me`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    return await parseClientApiResponse<GetMeResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function getWorkspaceInvitations() {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/users/me/invitations`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
    );

    return await parseClientApiResponse<GetWorkspaceInvitationsResponse>(
      response,
    );
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}

export async function checkUsernameAvailability(username: string) {
  try {
    const searchParams = new URLSearchParams();
    if (username) searchParams.set("username", username);

    const query = searchParams.toString();
    const url = `${clientConfig.API_PROXY_URL}/users/username/check${query ? `?${query}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    return await parseClientApiResponse<CheckUsernameAvailabilityResponse>(
      response,
    );
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Network error, please try again later", { cause: error });
  }
}
