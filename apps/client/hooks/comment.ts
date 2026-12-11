"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "@/hooks/keys";
import { deleteComment, getIssueComments } from "@/lib/services/comment";
import { toast } from "@/components/ui/toast";

export const useIssueComments = (
  workspaceId: string,
  issueId: string,
  enabled = true,
) => {
  return useInfiniteQuery({
    queryKey: queryKeys.issues.comments(workspaceId, issueId),
    initialPageParam: undefined as string | undefined,

    queryFn: async ({ pageParam }) => {
      const result = await getIssueComments(workspaceId, issueId, pageParam);

      if (!result.success) {
        throw new Error(result.message);
      }

      if (!result.data) {
        throw new Error("Failed to load comments");
      }

      return result.data;
    },

    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: enabled && Boolean(workspaceId) && Boolean(issueId),
  });
};

export const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workspaceId,
      commentId,
    }: {
      workspaceId: string;
      issueId: string;
      commentId: string;
    }) => {
      const result = await deleteComment(workspaceId, commentId);

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: (result, { workspaceId, issueId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.issues.comments(workspaceId, issueId),
      });

      toast.add({
        description: result.message || "Comment deleted successfully",
        type: "success",
      });
    },
    onError: (error) => {
      toast.add({
        description: error.message || "Failed to delete comment",
        type: "error",
      });
    },
  });
};
