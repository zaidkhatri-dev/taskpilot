"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/keys";
import { getIssue } from "@/lib/services/issue";

export const useIssue = (
  workspaceId: string,
  issueId: string,
  enabled = true,
) => {
  return useQuery({
    queryKey: queryKeys.issues.scope(workspaceId, issueId),

    queryFn: async () => {
      const result = await getIssue(workspaceId, issueId);

      if (!result.success) {
        throw new Error(result.message);
      }

      if (!result.data) {
        throw new Error("Issue not found");
      }

      return result.data;
    },

    enabled: enabled && Boolean(workspaceId) && Boolean(issueId),
  });
};
