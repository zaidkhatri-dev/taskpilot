"use client";

import { useState, type ReactNode } from "react";
import { Edit, MoreHorizontal, Trash, UserMinus, UserPlus } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import {
  AssignIssueDialog,
  type AssignIssueTargetAssignee,
} from "@/components/issue/forms/AssignIssueDialog";
import {
  IssueUpdateForm,
  type IssueUpdateTarget,
} from "@/components/issue/forms/UpdateIssueForm";
import { useMe } from "@/hooks/user";
import {
  useAssignIssue,
  useDeleteIssue,
  useIssueAssignmentPermissions,
} from "@/hooks/issue";
import { useWorkspacePermission, useWorkspaceRole } from "@/hooks/workspace";
import { canModifyIssue } from "@repo/shared/utility/issue";

type ActiveDialog = "assign" | "edit" | "delete" | null;

export interface IssueActionTarget extends IssueUpdateTarget {
  assignedTo?: AssignIssueTargetAssignee | null;
}

export interface IssueActionMenuProps {
  workspaceId: string;
  issue: IssueActionTarget;
}

interface ActionConfig {
  id: Exclude<ActiveDialog, null> | "unassign";
  menuLabel: string;
  icon: ReactNode;
  menuVariant?: "destructive";
  closeOnClick?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export const IssueActionMenu = ({
  workspaceId,
  issue,
}: IssueActionMenuProps) => {
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);

  const { data: me } = useMe();
  const isCreator = Boolean(
    me?.id && issue.createdById && me.id === issue.createdById,
  );

  const role = useWorkspaceRole(workspaceId);
  if (!role) return null;

  const canUpdateIssue =
    useWorkspacePermission(workspaceId, "issue:update") &&
    canModifyIssue(role, isCreator);
  const canDeleteIssue =
    useWorkspacePermission(workspaceId, "issue:delete") &&
    canModifyIssue(role, isCreator);

  const { canAssignSelf, canAssignOther, canAssign, canUnassign } =
    useIssueAssignmentPermissions(workspaceId, issue);

  const { mutate: assignIssueMutation, isPending: isAssigning } =
    useAssignIssue();
  const { mutate: deleteIssueMutation, isPending: isDeleting } =
    useDeleteIssue();

  if (!canAssign && !canUnassign && !canUpdateIssue && !canDeleteIssue) {
    return null;
  }

  const actions: ActionConfig[] = [
    ...(canAssign
      ? [
          {
            id: "assign" as const,
            menuLabel: "Assign issue",
            icon: <UserPlus />,
            closeOnClick: false,
            onSelect: () => setActiveDialog("assign"),
          },
        ]
      : []),
    ...(canUnassign
      ? [
          {
            id: "unassign" as const,
            menuLabel: "Unassign issue",
            icon: <UserMinus />,
            closeOnClick: true,
            disabled: isAssigning,
            onSelect: () =>
              assignIssueMutation({
                workspaceId,
                issueId: issue.id,
                action: "unassign",
                assignToId: null,
              }),
          },
        ]
      : []),
    ...(canUpdateIssue
      ? [
          {
            id: "edit" as const,
            menuLabel: "Edit issue",
            icon: <Edit />,
            closeOnClick: false,
            onSelect: () => setActiveDialog("edit"),
          },
        ]
      : []),
    ...(canDeleteIssue
      ? [
          {
            id: "delete" as const,
            menuLabel: "Delete issue",
            icon: <Trash />,
            menuVariant: "destructive" as const,
            closeOnClick: false,
            onSelect: () => setActiveDialog("delete"),
          },
        ]
      : []),
  ];

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Issue actions">
              <MoreHorizontal />
            </Button>
          }
        />

        <DropdownMenuContent align="end">
          {actions.map((action, index) => (
            <div key={action.id}>
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant={action.menuVariant}
                closeOnClick={action.closeOnClick}
                disabled={action.disabled}
                onClick={action.onSelect}
              >
                {action.icon}
                {action.menuLabel}
              </DropdownMenuItem>
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {canAssign && (
        <AssignIssueDialog
          workspaceId={workspaceId}
          issueId={issue.id}
          currentAssignee={issue.assignedTo ?? null}
          canAssignSelf={canAssignSelf}
          canAssignOther={canAssignOther}
          open={activeDialog === "assign"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
        />
      )}

      {canUpdateIssue && (
        <IssueUpdateForm
          workspaceId={workspaceId}
          issue={issue}
          trigger={<span className="hidden" />}
          triggerIsNativeButton={false}
          open={activeDialog === "edit"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
        />
      )}

      {canDeleteIssue && (
        <ConfirmationDialog
          open={activeDialog === "delete"}
          onOpenChange={(open) => !open && setActiveDialog(null)}
          trigger={<span className="hidden" />}
          title="Delete issue"
          confirmLabel="Delete issue"
          confirmVariant="destructive"
          isPending={isDeleting}
          onConfirm={(close) => {
            deleteIssueMutation(
              { workspaceId, issueId: issue.id },
              {
                onSuccess: () => close(),
              },
            );
          }}
          isNativeButton={false}
        >
          Are you sure you want to delete &ldquo;{issue.title}&rdquo;? This
          action cannot be undone.
        </ConfirmationDialog>
      )}
    </div>
  );
};
