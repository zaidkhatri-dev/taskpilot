"use server";

import { createBoardSchema, updateBoardSchema } from "@repo/validation/board";
import { cleanFormData, validateAction } from "@/lib/utils/form";
import { clientConfig } from "@/config";
import type {
  CreateBoardResponse,
  UpdateBoardResponse,
} from "@repo/shared/contracts/response/board";
import type { FormActionState } from "@/types/form";
import { handleServerNetworkError } from "@/lib/utils/network";
import { getCookieForServerActions } from "@/lib/utils/cookie";

export async function createBoard(
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> {
  const objFormData = cleanFormData(formData);

  const result = validateAction(objFormData, createBoardSchema);

  if (!result.success) {
    return result;
  }

  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${result.data?.workspaceId}/boards`,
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

    const data: CreateBoardResponse = await response.json();

    return {
      success: data.success,
      message: data.message,
      data: data.data
        ? {
            id: data.data.id,
            name: data.data.name,
            description: data.data.description,
          }
        : null,
      errors: null,
      values: objFormData,
      submissionId: Date.now(),
    };
  } catch (error) {
    return handleServerNetworkError(error, objFormData);
  }
}

export async function updateBoard(
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> {
  const objFormData = cleanFormData(formData);

  const result = validateAction(objFormData, updateBoardSchema);

  if (!result.success) {
    return result;
  }

  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${result.data?.workspaceId}/boards/${result.data?.boardId}`,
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

    const data: UpdateBoardResponse = await response.json();

    return {
      success: data.success,
      message: data.message,
      data: data.data
        ? {
            id: data.data.id,
            name: data.data.name,
            description: data.data.description,
          }
        : null,
      errors: null,
      values: objFormData,
      submissionId: Date.now(),
    };
  } catch (error) {
    return handleServerNetworkError(error, objFormData);
  }
}
