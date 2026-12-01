"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteSection } from "@/lib/services/section";
import { queryKeys } from "@/hooks/keys";
import { toast } from "@/components/ui/toast";

export const useDeleteSection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workspaceId,
      sectionId,
    }: {
      workspaceId: string;
      boardId: string;
      sectionId: string;
    }) => {
      const result = await deleteSection(workspaceId, sectionId);

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: (result, { workspaceId, boardId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.scope(workspaceId, boardId),
      });
      toast.add({
        description: result.message || "Section deleted successfully",
        type: "success",
      });
    },
    onError: (error) => {
      toast.add({
        description: error.message || "Failed to delete section",
        type: "error",
      });
    },
  });
};
