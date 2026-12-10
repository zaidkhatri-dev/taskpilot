"use server";

import {
  createSectionSchema,
  updateSectionSchema,
} from "@repo/validation/section";
import { cleanFormData, validateAction } from "../utils/form";
import { clientConfig } from "@repo/config/client";
import type {
  CreateSectionResponse,
  UpdateSectionResponse,
} from "@repo/shared/contracts/response/section";
import type { FormActionState } from "@/types/form";
import { handleServerNetworkError } from "../utils/network";
import { getCookieForServerActions } from "../utils/cookie";

export const createSection = async (
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> => {
  const objFormData = cleanFormData(formData);

  const result = validateAction(objFormData, createSectionSchema);

  if (!result.success) {
    return result;
  }

  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${result?.data?.workspaceId}/sections`,
      {
        method: "POST",
        body: JSON.stringify(result.data),
        headers: {
          "Content-Type": "application/json",
          Cookie: `connect.sid=${(await getCookieForServerActions("connect.sid"))?.value || ""}`,
        },
        credentials: "include",
      },
    );

    const data: CreateSectionResponse = await response.json();

    return {
      success: data.success,
      message: data.message,
      data: data.data
        ? {
            id: data.data.id,
            title: data.data.title,
            position: data.data.position,
          }
        : null,
      errors: null,
      values: objFormData,
      submissionId: Date.now(),
    };
  } catch (error) {
    return handleServerNetworkError(error, objFormData);
  }
};

export const updateSection = async (
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> => {
  const objFormData = cleanFormData(formData);

  const result = validateAction(objFormData, updateSectionSchema);

  if (!result.success) {
    return result;
  }

  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${result?.data?.workspaceId}/sections/${result?.data?.sectionId}`,
      {
        method: "PATCH",
        body: JSON.stringify(result.data),
        headers: {
          "Content-Type": "application/json",
          Cookie: `connect.sid=${(await getCookieForServerActions("connect.sid"))?.value || ""}`,
        },
        credentials: "include",
      },
    );

    const data: UpdateSectionResponse = await response.json();

    return {
      success: data.success,
      message: data.message,
      data: data.data
        ? {
            id: data.data.id,
            title: data.data.title,
            position: data.data.position,
          }
        : null,
      errors: null,
      values: objFormData,
      submissionId: Date.now(),
    };
  } catch (error) {
    return handleServerNetworkError(error, objFormData);
  }
};
