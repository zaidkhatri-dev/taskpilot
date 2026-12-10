"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/hooks/keys";
import {
  assignIssue,
  deleteIssue,
  getIssue,
  type AssignIssuePayload,
} from "@/lib/services/issue";
import { useMe } from "@/hooks/user";
import { useWorkspacePermission, useWorkspaceRole } from "@/hooks/workspace";
import { toast } from "@/components/ui/toast";
import {
  canPerformAssignment,
  resolveAssignmentScenario,
} from "@repo/shared/utility/issue";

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

export const useAssignIssue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      workspaceId,
      issueId,
      ...payload
    }: {
      workspaceId: string;
      issueId: string;
    } & AssignIssuePayload) => {
      const result = await assignIssue(workspaceId, issueId, payload);

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: (result, { workspaceId, issueId, action }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.issues.scope(workspaceId, issueId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.boards.all(workspaceId),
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
};

export const useIssueAssignmentPermissions = (
  workspaceId: string | undefined,
  issue: {
    createdById?: string;
    assignedTo?: { id: string } | null;
  },
) => {
  const { data: me } = useMe();
  const role = useWorkspaceRole(workspaceId);
  const hasAssignPermission = useWorkspacePermission(
    workspaceId,
    "issue:assign",
  );

  if (!hasAssignPermission || !role || !me?.id) {
    return {
      canAssignSelf: false,
      canAssignOther: false,
      canAssign: false,
      canUnassign: false,
    };
  }

  const currentAssigneeId = issue.assignedTo?.id ?? null;
  const relation = {
    isCreator: Boolean(issue.createdById && me.id === issue.createdById),
    isAssignee: currentAssigneeId === me.id,
  };

  const selfScenario = resolveAssignmentScenario(
    me.id,
    me.id,
    currentAssigneeId,
  );
  const canAssignSelf = selfScenario
    ? canPerformAssignment(role, selfScenario, relation)
    : false;

  const canAssignOther = canPerformAssignment(role, "assign:other", relation);

  const unassignScenario = resolveAssignmentScenario(
    null,
    me.id,
    currentAssigneeId,
  );
  const canUnassign = unassignScenario
    ? canPerformAssignment(role, unassignScenario, relation)
    : false;

  return {
    canAssignSelf,
    canAssignOther,
    canAssign: canAssignSelf || canAssignOther,
    canUnassign,
  };
};
