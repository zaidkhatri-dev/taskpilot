"use server";

import { createIssueSchema } from "@repo/validation/issue";
import { cleanFormData, validateAction } from "../utils/form";
import { clientConfig } from "@repo/config/client";
import type { CreateIssueResponse } from "@repo/contracts/response/issue";
import type { FormActionState } from "@/types/form";
import { handleServerNetworkError } from "../utils/network";
import { getCookieForServerActions } from "../utils/cookie";

export const createIssue = async (
  _prevState: FormActionState | null,
  formData: FormData,
): Promise<FormActionState> => {
  const objFormData = cleanFormData(formData);

  const rawDeadline = objFormData.deadline;
  const normalizedFormData = {
    ...objFormData,
    description: objFormData.description ?? null,
    assignedToId: objFormData.assignedToId ?? null,
    deadline:
      typeof rawDeadline === "string" && rawDeadline.trim() !== ""
        ? new Date(rawDeadline)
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
