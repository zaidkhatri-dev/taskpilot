"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/keys";
import { deleteIssue, getIssue } from "@/lib/services/issue";
import { toast } from "@/components/ui/toast";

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

export const useDeleteIssue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workspaceId,
      issueId,
    }: {
      workspaceId: string;
      issueId: string;
    }) => {
      const result = await deleteIssue(workspaceId, issueId);

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: (result, { workspaceId, issueId }) => {
      queryClient.removeQueries({
        queryKey: queryKeys.issues.scope(workspaceId, issueId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.all(workspaceId),
      });

      toast.add({
        description: result.message || "Issue deleted successfully",
        type: "success",
      });
    },
    onError: (error) => {
      toast.add({
        description: error.message || "Failed to delete issue",
        type: "error",
      });
    },
  });
};
