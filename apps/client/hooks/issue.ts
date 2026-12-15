"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/keys";
import {
  assignIssue,
  deleteIssue,
  getIssue,
  moveIssue,
  type AssignIssuePayload,
} from "@/lib/services/issue";
import { useMe } from "@/hooks/user";
import { useWorkspaceRole } from "@/hooks/workspace";
import { toast } from "@/components/ui/toast";
import { getAssignmentCapabilities } from "@repo/shared/utility/issue";
import { checkPermission } from "@repo/shared/utility/workspace";
import { useMemo } from "react";

export function useIssue(workspaceId: string, issueId: string, enabled = true) {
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
}

export function useMoveIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workspaceId,
      issueId,
      sectionId,
      beforeIssueId,
      afterIssueId,
    }: {
      workspaceId: string;
      boardId: string;
      issueId: string;
      sectionId: string;
      beforeIssueId: string | null;
      afterIssueId: string | null;
    }) => {
      const result = await moveIssue(
        workspaceId,
        issueId,
        sectionId,
        beforeIssueId,
        afterIssueId,
      );

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: (_result, { workspaceId, boardId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.scope(workspaceId, boardId),
      });
    },
    onError: (error, { workspaceId, boardId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.scope(workspaceId, boardId),
      });

      toast.add({
        description: error.message || "Failed to move issue",
        type: "error",
      });
    },
  });
}

export function useDeleteIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workspaceId,
      issueId,
    }: {
      workspaceId: string;
      boardId: string;
      issueId: string;
    }) => {
      const result = await deleteIssue(workspaceId, issueId);

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: (result, { workspaceId, boardId, issueId }) => {
      queryClient.removeQueries({
        queryKey: queryKeys.issues.scope(workspaceId, issueId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.scope(workspaceId, boardId),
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
}

export function useAssignIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workspaceId,
      issueId,
      ...payload
    }: {
      workspaceId: string;
      boardId: string;
      issueId: string;
    } & AssignIssuePayload) => {
      const result = await assignIssue(workspaceId, issueId, payload);

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: (result, { workspaceId, boardId, issueId, action }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.issues.scope(workspaceId, issueId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.scope(workspaceId, boardId),
      });

      toast.add({
        description:
          result.message ||
          (action === "unassign"
            ? "Issue unassigned successfully"
            : "Issue assigned successfully"),
        type: "success",
      });
    },
    onError: (error) => {
      toast.add({
        description: error.message || "Failed to update issue assignment",
        type: "error",
      });
    },
  });
}

const NO_ASSIGNMENT = {
  canAssignSelf: false,
  canAssignOther: false,
  canUnassign: false,
} as const;

export function useIssueAssignmentPermissions(
  workspaceId: string | undefined,
  issue: { createdById?: string | null; assignedTo?: { id: string } | null },
) {
  const { data: me } = useMe();
  const role = useWorkspaceRole(workspaceId);

  const meId = me?.id;
  const createdById = issue.createdById ?? null;
  const assignedToId = issue.assignedTo?.id ?? null;

  return useMemo(() => {
    return !meId || !role || !checkPermission("issue:assign", role)
      ? NO_ASSIGNMENT
      : getAssignmentCapabilities(role, meId, { createdById, assignedToId });
  }, [meId, role, createdById, assignedToId]);
}
