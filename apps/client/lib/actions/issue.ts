"use server";

import { createIssueSchema, updateIssueSchema } from "@repo/validation/issue";
import { cleanFormData, validateAction } from "../utils/form";
import { clientConfig } from "@repo/config/client";
import type {
  CreateIssueResponse,
  UpdateIssueResponse,
} from "@repo/shared/contracts/response/issue";
import type { FormActionState } from "@/types/form";
import { handleServerNetworkError } from "../utils/network";
import { getCookieForServerActions } from "../utils/cookie";

export const createIssue = async (
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> => {
  const objFormData = cleanFormData(formData);

  const normalizedFormData = {
    ...objFormData,
    description: objFormData.description ?? null,
    assignedToId: objFormData.assignedToId ?? null,
    deadline:
      typeof objFormData.deadline === "string" && objFormData.deadline !== ""
        ? objFormData.deadline
        : null,
  };

  const result = validateAction(normalizedFormData, createIssueSchema);

  if (!result.success) {
    return {
      ...result,
      values: objFormData,
    };
  }

  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${result?.data?.workspaceId}/issues`,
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

    const data: CreateIssueResponse = await response.json();

    return {
      success: data.success,
      message: data.message,
      data: data.data
        ? {
            id: data.data.id,
            title: data.data.title,
            description: data.data.description,
            assignedToId: data.data.assignedToId,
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

export const updateIssue = async (
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> => {
  const objFormData = cleanFormData(formData);

  const normalizedFormData = {
    ...objFormData,
    ...(formData.has("description")
      ? { description: objFormData.description ?? null }
      : {}),
    ...(formData.has("deadline")
      ? {
          deadline:
            typeof objFormData.deadline === "string" &&
            objFormData.deadline !== ""
              ? objFormData.deadline
              : null,
        }
      : {}),
  };

  const result = validateAction(normalizedFormData, updateIssueSchema);

  if (!result.success) {
    return {
      ...result,
      values: objFormData,
    };
  }

  try {
    const response = await fetch(
      `${clientConfig.NEXT_PUBLIC_API_URL}/workspaces/${result.data?.workspaceId}/issues/${result.data?.issueId}`,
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

    const data: UpdateIssueResponse = await response.json();

    return {
      success: data.success,
      message: data.message,
      data: data.data
        ? {
            id: data.data.id,
            title: data.data.title,
            description: data.data.description,
            deadline: data.data.deadline,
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
