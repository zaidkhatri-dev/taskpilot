"use server";

import {
  addCommentSchema,
  updateCommentSchema,
} from "@repo/validation/comment";
import type {
  addCommentResponse,
  UpdateCommentResponse,
} from "@repo/shared/contracts/response/comment";
import type { FormActionState } from "@/types/form";
import { cleanFormData, validateAction } from "@/lib/utils/form";
import { clientConfig } from "@repo/config/client";
import { handleServerNetworkError } from "@/lib/utils/network";
import { getCookieForServerActions } from "@/lib/utils/cookie";

export const addComment = async (
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> => {
  const objFormData = cleanFormData(formData);
  const result = validateAction(objFormData, addCommentSchema);

  if (!result.success) {
    return result;
  }

  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${result.data?.workspaceId}/comments`,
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

    const data: addCommentResponse = await response.json();

    return {
      success: data.success,
      message: data.message,
      data: data.data
        ? {
            id: data.data.id,
            content: data.data.content,
            commentedById: data.data.commentedById,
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

export const updateComment = async (
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> => {
  const objFormData = cleanFormData(formData);
  const result = validateAction(objFormData, updateCommentSchema);

  if (!result.success) {
    return result;
  }

  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${result.data?.workspaceId}/comments/${result.data?.commentId}`,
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

    const data: UpdateCommentResponse = await response.json();

    return {
      success: data.success,
      message: data.message,
      data: data.data
        ? {
            id: data.data.id,
            content: data.data.content,
            commentedById: data.data.commentedById,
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
