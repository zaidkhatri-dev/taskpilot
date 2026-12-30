"use client";

import { clientConfig } from "@/client-config";
import type {
  GetWSTokenResponse,
  SessionResponse,
} from "@repo/shared/contracts/response/auth";
import type { EmptyResponse } from "@repo/shared/contracts/response/common";

export async function getSession() {
  try {
    const response = await fetch(`${clientConfig.API_PROXY_URL}/auth/session`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const result: SessionResponse = await response.json();
    return result;
  } catch {
    throw new Error("Network error, please try again later");
  }
}

export async function logout(): Promise<EmptyResponse> {
  try {
    const response = await fetch(`${clientConfig.API_PROXY_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    const result: EmptyResponse = await response.json();
    return result;
  } catch {
    throw new Error("Network error, please try again later");
  }
}

export async function generateWSToken(): Promise<
  GetWSTokenResponse & { status: number }
> {
  try {
    const response = await fetch(
      `${clientConfig.API_PROXY_URL}/auth/ws/token`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    const result: GetWSTokenResponse = await response.json();
    return { ...result, status: response.status };
  } catch {
    throw new Error("Network error, please try again later");
  }
}
